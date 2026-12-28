package com.redxsensi.app

import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.animation.LinearInterpolator
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import coil.load
import coil.transform.CircleCropTransformation

data class PhoneSpec(
    val brand: String,
    val model: String,
    val general: Int,
    val redDot: Int,
    val scope2x: Int,
    val scope4x: Int,
    val sniper: Int,
    val freeLook: Int,
    val dpi: Int,
    val fireBtn: Int
)

object AppConfigStore {
    const val APP_NAME = "RED X SENSI"
    const val LOGO_URL = "https://i.postimg.cc/c1Bs47BG/file-00000000ceec9211b84e93a97b2f5af5.png"
    const val REQUIRE_PASSWORD = false
    val VALID_KEYS = setOf()

    val DEFAULT_SENSITIVITY = PhoneSpec(
        "Universal",
        "RED X Standard",
        192,
        176,
        162,
        146,
        98,
        160,
        560,
        49
    )

    val PHONES = listOf(
        PhoneSpec("Samsung", "Galaxy S", 184, 165, 151, 137, 76, 158, 511, 44),
        PhoneSpec("Samsung", "Galaxy S Ultra", 186, 168, 153, 139, 77, 159, 523, 46),
        PhoneSpec("Samsung", "Galaxy S FE", 189, 171, 155, 141, 78, 161, 534, 48),
        PhoneSpec("Samsung", "Galaxy A", 193, 175, 158, 144, 79, 164, 546, 50),
        PhoneSpec("Samsung", "Galaxy A Pro", 191, 174, 160, 142, 80, 161, 558, 49),
        PhoneSpec("Samsung", "Galaxy M", 196, 179, 164, 151, 81, 165, 569, 53),
        PhoneSpec("Samsung", "Galaxy F", 195, 178, 162, 149, 82, 169, 577, 52),
        PhoneSpec("Samsung", "Galaxy Z Fold", 181, 162, 145, 132, 83, 154, 492, 43),
        PhoneSpec("Samsung", "Galaxy Z Flip", 183, 164, 150, 133, 84, 155, 478, 45),
        PhoneSpec("Xiaomi / POCO", "POCO F", 188, 170, 155, 138, 85, 159, 604, 45),
        PhoneSpec("Xiaomi / POCO", "POCO F Pro", 185, 167, 151, 139, 86, 155, 616, 44),
        PhoneSpec("Xiaomi / POCO", "POCO X", 191, 173, 156, 144, 87, 160, 629, 47),
        PhoneSpec("Xiaomi / POCO", "POCO X Pro", 190, 172, 158, 142, 88, 164, 641, 46),
        PhoneSpec("Xiaomi / POCO", "POCO M", 196, 180, 165, 149, 89, 169, 583, 51),
        PhoneSpec("Xiaomi / POCO", "POCO C", 199, 186, 170, 154, 90, 171, 486, 56),
        PhoneSpec("Xiaomi / POCO", "Redmi Note", 194, 177, 160, 149, 91, 165, 571, 50),
        PhoneSpec("Xiaomi / POCO", "Redmi Note Pro", 192, 175, 161, 146, 92, 162, 595, 48),
        PhoneSpec("Xiaomi / POCO", "Redmi K", 187, 169, 154, 139, 93, 156, 652, 45),
        PhoneSpec("Xiaomi / POCO", "Redmi Turbo", 189, 171, 155, 140, 94, 163, 664, 46),
        PhoneSpec("Xiaomi / POCO", "Xiaomi Ultra", 182, 163, 146, 131, 95, 155, 549, 43),
        PhoneSpec("iPhone", "iPhone Pro Max", 172, 152, 138, 124, 96, 144, 431, 42),
        PhoneSpec("iPhone", "iPhone Pro", 174, 155, 140, 126, 97, 145, 419, 44),
        PhoneSpec("iPhone", "iPhone Plus", 176, 157, 141, 127, 98, 146, 443, 45),
        PhoneSpec("iPhone", "iPhone Standard", 179, 160, 143, 129, 99, 148, 407, 47),
        PhoneSpec("iPhone", "iPhone Mini", 181, 163, 149, 131, 100, 155, 394, 49),
        PhoneSpec("iPhone", "iPhone XR", 186, 169, 154, 141, 101, 159, 382, 53),
        PhoneSpec("iPhone", "iPhone SE", 188, 172, 156, 143, 102, 160, 368, 55),
        PhoneSpec("iPhone", "iPhone XS", 183, 166, 149, 136, 103, 154, 375, 51),
        PhoneSpec("Realme", "Realme GT", 189, 171, 157, 140, 104, 159, 635, 46),
        PhoneSpec("Realme", "Realme GT Neo", 187, 169, 154, 137, 105, 156, 647, 45),
        PhoneSpec("Realme", "Realme Narzo", 194, 177, 161, 149, 106, 168, 608, 49),
        PhoneSpec("Realme", "Realme Number Pro", 192, 174, 157, 145, 107, 165, 586, 48),
        PhoneSpec("Realme", "Realme P Series", 195, 178, 164, 148, 108, 167, 622, 50),
        PhoneSpec("Realme", "Realme C Series", 198, 184, 169, 153, 109, 169, 502, 54),
        PhoneSpec("Realme", "Realme Q Series", 193, 176, 160, 144, 76, 163, 563, 51),
        PhoneSpec("Realme", "Realme X Series", 190, 173, 156, 145, 77, 159, 574, 47),
        PhoneSpec("iQOO / Vivo", "iQOO Flagship", 184, 166, 152, 137, 78, 158, 671, 43),
        PhoneSpec("iQOO / Vivo", "iQOO Neo", 186, 168, 153, 138, 79, 159, 658, 44),
        PhoneSpec("iQOO / Vivo", "iQOO Z Series", 191, 173, 157, 142, 80, 163, 619, 48),
        PhoneSpec("iQOO / Vivo", "Vivo X Series", 188, 170, 153, 138, 81, 159, 554, 46),
        PhoneSpec("iQOO / Vivo", "Vivo V Series", 193, 176, 162, 148, 82, 163, 542, 50),
        PhoneSpec("iQOO / Vivo", "Vivo T Series", 196, 180, 165, 151, 83, 165, 579, 52),
        PhoneSpec("iQOO / Vivo", "Vivo Y Series", 199, 185, 169, 155, 84, 173, 473, 56),
        PhoneSpec("iQOO / Vivo", "OPPO Reno", 192, 175, 158, 144, 85, 165, 538, 49),
        PhoneSpec("iQOO / Vivo", "OPPO Find", 185, 167, 153, 135, 86, 157, 561, 45),
        PhoneSpec("Infinix / Tecno", "Infinix GT", 189, 172, 157, 144, 87, 160, 679, 46),
        PhoneSpec("Infinix / Tecno", "Infinix Note", 194, 178, 162, 149, 88, 164, 532, 51),
        PhoneSpec("Infinix / Tecno", "Infinix Hot", 197, 183, 166, 153, 89, 166, 497, 55),
        PhoneSpec("Infinix / Tecno", "Infinix Zero", 192, 175, 161, 144, 90, 166, 591, 49),
        PhoneSpec("Infinix / Tecno", "Tecno Camon", 193, 177, 162, 145, 91, 166, 601, 48),
        PhoneSpec("Infinix / Tecno", "Tecno Pova", 195, 181, 165, 153, 92, 167, 644, 52),
        PhoneSpec("Infinix / Tecno", "Itel Gaming", 200, 189, 172, 160, 93, 171, 462, 58),
        PhoneSpec("OnePlus / Gaming", "OnePlus Pro", 186, 168, 154, 138, 94, 156, 612, 45),
        PhoneSpec("OnePlus / Gaming", "OnePlus Nord", 192, 174, 159, 143, 95, 161, 588, 49),
        PhoneSpec("OnePlus / Gaming", "ASUS ROG", 178, 159, 143, 127, 96, 152, 706, 41),
        PhoneSpec("OnePlus / Gaming", "RedMagic", 180, 161, 144, 133, 97, 153, 694, 42),
        PhoneSpec("OnePlus / Gaming", "Google Pixel", 188, 170, 156, 141, 98, 160, 494, 47),
        PhoneSpec("OnePlus / Gaming", "Nothing Phone", 190, 173, 158, 143, 99, 161, 566, 48),
        PhoneSpec("OnePlus / Gaming", "Motorola Edge", 191, 174, 158, 143, 100, 161, 626, 50),
        PhoneSpec("OnePlus / Gaming", "Honor Magic", 187, 169, 152, 137, 101, 156, 576, 46)
    )
}

class MainActivity : AppCompatActivity() {

    private var telegramLaunchedOnce = false
    private var isLoggedIn = false

    private val overlayPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {
            if (Settings.canDrawOverlays(this)) {
                launchFloatingWindow()
            } else {
                Toast.makeText(this, "Grant overlay permission to display the floating logo.", Toast.LENGTH_LONG).show()
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        IntegrityGuard.enforceOrCrash(this)
        super.onCreate(savedInstanceState)

        // Automatically open locked Telegram on launch; returning opens the Login screen
        if (true && !telegramLaunchedOnce) {
            telegramLaunchedOnce = true
            openLockedTelegram()
        }

        renderLoginScreen()
    }

    override fun onResume() {
        super.onResume()
        IntegrityGuard.enforceOrCrash(this)
        if (isLoggedIn && Settings.canDrawOverlays(this)) {
            launchFloatingWindow()
        }
    }

    private fun openLockedTelegram() {
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(IntegrityGuard.getLockedTelegramUrl()))
            startActivity(intent)
        } catch (_: Exception) {
            // Fall through straight to login if Telegram is unavailable
        }
    }

    private fun renderLoginScreen() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#09090B"))
            setPadding(64, 64, 64, 64)
        }

        val logoFrame = FrameLayout(this).apply {
            layoutParams = LinearLayout.LayoutParams(240, 240).apply { bottomMargin = 32 }
        }

        val ring = View(this).apply {
            layoutParams = FrameLayout.LayoutParams(240, 240, Gravity.CENTER)
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setStroke(8, Color.parseColor("#E11D48"))
            }
        }
        ObjectAnimator.ofFloat(ring, "rotation", 0f, 360f).apply {
            duration = 3000
            repeatCount = ValueAnimator.INFINITE
            interpolator = LinearInterpolator()
            start()
        }

        val logoView = ImageView(this).apply {
            layoutParams = FrameLayout.LayoutParams(190, 190, Gravity.CENTER)
            load(AppConfigStore.LOGO_URL) {
                transformations(CircleCropTransformation())
            }
        }
        logoFrame.addView(ring)
        logoFrame.addView(logoView)
        root.addView(logoFrame)

        root.addView(TextView(this).apply {
            text = AppConfigStore.APP_NAME
            textSize = 28f
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, 40)
        })

        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = 28 }
        }

        val input = EditText(this).apply {
            hint = "Enter password"
            setHintTextColor(Color.parseColor("#71717A"))
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.parseColor("#181519"))
            setPadding(36, 28, 36, 28)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }

        val pasteBtn = Button(this).apply {
            text = "PASTE"
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.parseColor("#2A1D24"))
            setOnClickListener {
                val cb = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                val clip = cb.primaryClip?.getItemAt(0)?.text?.toString()?.trim()
                if (!clip.isNullOrEmpty()) {
                    input.setText(clip)
                }
            }
        }

        row.addView(input)
        row.addView(pasteBtn)
        root.addView(row)

        val loginBtn = Button(this).apply {
            text = "LOGIN"
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.parseColor("#E11D48"))
            setOnClickListener {
                val entered = input.text.toString().trim().uppercase()
                val allowed = !AppConfigStore.REQUIRE_PASSWORD || AppConfigStore.VALID_KEYS.contains(entered)
                if (allowed) {
                    isLoggedIn = true
                    requestOverlayAndStart()
                } else {
                    Toast.makeText(this@MainActivity, "Invalid password", Toast.LENGTH_SHORT).show()
                }
            }
        }
        root.addView(loginBtn)

        setContentView(root)
    }

    private fun requestOverlayAndStart() {
        if (!Settings.canDrawOverlays(this)) {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:$packageName")
            )
            overlayPermissionLauncher.launch(intent)
        } else {
            launchFloatingWindow()
        }
    }

    private fun launchFloatingWindow() {
        startForegroundService(Intent(this, FloatingWindowService::class.java))
        Toast.makeText(this, "Floating logo active", Toast.LENGTH_SHORT).show()
    }
}
