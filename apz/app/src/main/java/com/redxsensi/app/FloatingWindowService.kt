package com.redxsensi.app

import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.view.animation.LinearInterpolator
import android.widget.Button
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import coil.load
import coil.transform.CircleCropTransformation

class FloatingWindowService : Service() {

    private lateinit var windowManager: WindowManager
    private var bubbleView: View? = null
    private var panelView: View? = null
    private var crosshairView: CrosshairOverlayView? = null
    private var fireRingView: View? = null
    private var lockButtonView: View? = null

    private var crosshairEnabled = false
    private var ringEnabled = false
    private var ringLocked = false
    private var activeSpec: PhoneSpec = AppConfigStore.DEFAULT_SENSITIVITY

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        IntegrityGuard.enforceOrCrash(this)
        startNotification()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        showBubble()
    }

    private fun startNotification() {
        val channelId = "redx_overlay_channel"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "RED X SENSI Overlay",
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
            val note = Notification.Builder(this, channelId)
                .setContentTitle(AppConfigStore.APP_NAME)
                .setContentText("Floating sensitivity panel active")
                .setSmallIcon(android.R.drawable.ic_menu_compass)
                .build()
            startForeground(101, note)
        }
    }

    private fun showBubble() {
        val sizePx = 156
        val params = WindowManager.LayoutParams(
            sizePx,
            sizePx,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 24
            y = 260
        }

        val frame = FrameLayout(this)
        val ring = View(this).apply {
            layoutParams = FrameLayout.LayoutParams(sizePx, sizePx, Gravity.CENTER)
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setStroke(7, Color.parseColor("#E11D48"))
            }
        }
        ObjectAnimator.ofFloat(ring, "rotation", 0f, 360f).apply {
            duration = 2800
            repeatCount = ValueAnimator.INFINITE
            interpolator = LinearInterpolator()
            start()
        }

        val logo = ImageView(this).apply {
            layoutParams = FrameLayout.LayoutParams(sizePx - 28, sizePx - 28, Gravity.CENTER)
            load(AppConfigStore.LOGO_URL) {
                transformations(CircleCropTransformation())
            }
        }

        frame.addView(ring)
        frame.addView(logo)

        var sx = 0
        var sy = 0
        var tx = 0f
        var ty = 0f
        frame.setOnTouchListener { _, e ->
            when (e.action) {
                MotionEvent.ACTION_DOWN -> {
                    sx = params.x; sy = params.y; tx = e.rawX; ty = e.rawY; true
                }
                MotionEvent.ACTION_MOVE -> {
                    params.x = sx + (e.rawX - tx).toInt()
                    params.y = sy + (e.rawY - ty).toInt()
                    windowManager.updateViewLayout(frame, params)
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (Math.abs(e.rawX - tx) < 12 && Math.abs(e.rawY - ty) < 12) togglePanel()
                    true
                }
                else -> false
            }
        }

        bubbleView = frame
        windowManager.addView(frame, params)
    }

    private fun togglePanel() {
        if (panelView != null) {
            windowManager.removeView(panelView)
            panelView = null
            return
        }

        val params = WindowManager.LayoutParams(
            820,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply { gravity = Gravity.CENTER }

        val scroll = ScrollView(this)
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(36, 30, 36, 30)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#EE121013"))
                cornerRadius = 36f
                setStroke(3, Color.parseColor("#E11D48"))
            }
        }

        container.addView(TextView(this).apply {
            text = "${AppConfigStore.APP_NAME} · ${activeSpec.model}"
            textSize = 15f
            setTextColor(Color.WHITE)
            setPadding(0, 0, 0, 18)
        })

        container.addView(TextView(this).apply {
            text = "GEN: ${activeSpec.general}  |  DOT: ${activeSpec.redDot}  |  2X: ${activeSpec.scope2x}\n" +
                "4X: ${activeSpec.scope4x}  |  AWM: ${activeSpec.sniper}  |  LOOK: ${activeSpec.freeLook}\n" +
                "DPI: ${activeSpec.dpi}  |  FIRE BTN: ${activeSpec.fireBtn}%"
            textSize = 12f
            setTextColor(Color.parseColor("#E4E4E7"))
            setPadding(0, 0, 0, 20)
        })

        container.addView(Button(this).apply {
            text = if (ringEnabled) "HIDE FIRE BUTTON RING" else "SHOW FIRE BUTTON RING + LOCK"
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.parseColor("#BE123C"))
            setOnClickListener {
                toggleFireButtonRing()
                text = if (ringEnabled) "HIDE FIRE BUTTON RING" else "SHOW FIRE BUTTON RING + LOCK"
            }
        })

        container.addView(Button(this).apply {
            text = if (crosshairEnabled) "HIDE CROSSHAIR" else "SHOW CROSSHAIR"
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.parseColor("#272126"))
            setOnClickListener {
                toggleCrosshair()
                text = if (crosshairEnabled) "HIDE CROSSHAIR" else "SHOW CROSSHAIR"
            }
        })

        container.addView(Button(this).apply {
            text = "TELEGRAM"
            setTextColor(Color.parseColor("#FDA4AF"))
            setBackgroundColor(Color.TRANSPARENT)
            setOnClickListener {
                val i = Intent(Intent.ACTION_VIEW, Uri.parse(IntegrityGuard.getLockedTelegramUrl()))
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(i)
            }
        })

        container.addView(Button(this).apply {
            text = "MINIMIZE"
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.parseColor("#181519"))
            setOnClickListener { togglePanel() }
        })

        scroll.addView(container)
        panelView = scroll
        windowManager.addView(scroll, params)
    }

    private fun toggleFireButtonRing() {
        ringEnabled = !ringEnabled
        if (!ringEnabled) {
            fireRingView?.let { windowManager.removeView(it) }
            lockButtonView?.let { windowManager.removeView(it) }
            fireRingView = null
            lockButtonView = null
            return
        }

        val ringSize = 220
        val ringParams = WindowManager.LayoutParams(
            ringSize,
            ringSize,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.BOTTOM or Gravity.END
            x = 120
            y = 160
        }

        val ringView = View(this).apply {
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setStroke(8, Color.parseColor("#E11D48"))
                setColor(Color.parseColor("#33E11D48"))
            }
        }

        var sx = 0; var sy = 0; var tx = 0f; var ty = 0f
        ringView.setOnTouchListener { _, e ->
            if (ringLocked) return@setOnTouchListener false
            when (e.action) {
                MotionEvent.ACTION_DOWN -> { sx = ringParams.x; sy = ringParams.y; tx = e.rawX; ty = e.rawY; true }
                MotionEvent.ACTION_MOVE -> {
                    ringParams.x = sx - (e.rawX - tx).toInt()
                    ringParams.y = sy - (e.rawY - ty).toInt()
                    windowManager.updateViewLayout(ringView, ringParams)
                    true
                }
                else -> false
            }
        }

        val lockParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.CENTER_VERTICAL or Gravity.END
            x = 32
        }

        val lockBtn = Button(this).apply {
            text = "LOCK"
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.parseColor("#2A1D24"))
        }

        var lx = 0; var ly = 0; var ltx = 0f; var lty = 0f
        lockBtn.setOnTouchListener { _, e ->
            when (e.action) {
                MotionEvent.ACTION_DOWN -> { lx = lockParams.x; ly = lockParams.y; ltx = e.rawX; lty = e.rawY; true }
                MotionEvent.ACTION_MOVE -> {
                    lockParams.x = lx - (e.rawX - ltx).toInt()
                    lockParams.y = ly + (e.rawY - lty).toInt()
                    windowManager.updateViewLayout(lockBtn, lockParams)
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (Math.abs(e.rawX - ltx) < 12 && Math.abs(e.rawY - lty) < 12) {
                        ringLocked = !ringLocked
                        lockBtn.text = if (ringLocked) "LOCKED" else "LOCK"
                        ringParams.flags = if (ringLocked) {
                            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
                        } else {
                            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                        }
                        windowManager.updateViewLayout(ringView, ringParams)
                    }
                    true
                }
                else -> false
            }
        }

        fireRingView = ringView
        lockButtonView = lockBtn
        windowManager.addView(ringView, ringParams)
        windowManager.addView(lockBtn, lockParams)
    }

    private fun toggleCrosshair() {
        crosshairEnabled = !crosshairEnabled
        if (crosshairEnabled) {
            val view = CrosshairOverlayView(this)
            val params = WindowManager.LayoutParams(
                WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE,
                PixelFormat.TRANSLUCENT
            )
            crosshairView = view
            windowManager.addView(view, params)
        } else {
            crosshairView?.let { windowManager.removeView(it) }
            crosshairView = null
        }
    }

    override fun onDestroy() {
        bubbleView?.let { windowManager.removeView(it) }
        panelView?.let { windowManager.removeView(it) }
        crosshairView?.let { windowManager.removeView(it) }
        fireRingView?.let { windowManager.removeView(it) }
        lockButtonView?.let { windowManager.removeView(it) }
        super.onDestroy()
    }
}
