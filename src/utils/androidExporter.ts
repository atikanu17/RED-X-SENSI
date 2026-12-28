import JSZip from 'jszip';
import type { AccessKey, AppConfig, SensitivityPreset } from '../types';
import { PHONE_CATALOG } from '../data/phones';

export interface ExportFile {
  path: string;
  language: string;
  description: string;
  content: string;
}

function xorEncodeBytes(input: string, xorKey = 0x5a): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i++) {
    bytes.push(input.charCodeAt(i) ^ xorKey);
  }
  return bytes;
}

export function generateAndroidProjectFiles(
  config: AppConfig,
  presets: SensitivityPreset[],
  keys: AccessKey[]
): ExportFile[] {
  const pkg = config.packageName || 'com.redxsensi.app';
  const pkgPath = pkg.replace(/\./g, '/');
  const xorKey = 0x5a;
  const encodedTelegram = xorEncodeBytes(config.telegramUrl, xorKey);
  const activeKeyList = keys
    .filter((k) => k.active)
    .map((k) => `"${k.key.replace(/"/g, '\\"')}"`)
    .join(', ');

  const base = presets[0];

  const phoneKotlinItems = PHONE_CATALOG.map(
    (p) =>
      `        PhoneSpec("${p.brand}", "${p.model}", ${p.general}, ${p.redDot}, ${p.scope2x}, ${p.scope4x}, ${p.sniperScope}, ${p.freeLook}, ${p.dpi}, ${p.fireButtonSize})`
  ).join(',\n');

  const workflowYaml = `name: Build RED X SENSI APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon

      - name: Copy APK into apz and APKs folders
        run: |
          mkdir -p apz APKs
          cp app/build/outputs/apk/debug/app-debug.apk "apz/${config.appName.replace(/\s+/g, '-')}-v${config.versionName}.apk"
          cp app/build/outputs/apk/debug/app-debug.apk "APKs/${config.appName.replace(/\s+/g, '-')}-v${config.versionName}.apk"

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${config.appName.replace(/\s+/g, '-')}-APK
          path: apz/*.apk

      - name: Commit APK to apz/ and APKs/
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add apz/*.apk APKs/*.apk
          git diff --cached --quiet || git commit -m "Build ${config.appName} v${config.versionName} APK into apz/ and APKs/"
          git push
`;

  const settingsGradle = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${config.appName.replace(/\s+/g, '')}"
include(":app")
`;

  const rootBuildGradle = `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`;

  const appBuildGradle = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "${pkg}"
    compileSdk = 35

    defaultConfig {
        applicationId = "${pkg}"
        minSdk = 24
        targetSdk = 35
        versionCode = 3
        versionName = "${config.versionName}"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("io.coil-kt:coil:2.7.0")
}
`;

  const proguardRules = `-keep class ${pkg}.IntegrityGuard { *; }
-repackageclasses 'rx'
-allowaccessmodification
-renamesourcefileattribute SourceFile
-assumenosideeffects class android.util.Log {
    public static int d(...);
    public static int v(...);
    public static int i(...);
}
`;

  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />

    <application
        android:allowBackup="false"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.RedXSensi"
        android:usesCleartextTraffic="false"
        tools:targetApi="35">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".FloatingWindowService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Floating sensitivity companion, lockable fire button ring, and crosshair overlay" />
        </service>
    </application>
</manifest>
`;

  const integrityGuardKt = `package ${pkg}

import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.Debug
import android.os.Process
import java.io.File
import java.security.MessageDigest
import kotlin.system.exitProcess

object IntegrityGuard {

    // XOR-obfuscated locked Telegram URL
    private const val XOR_KEY = 0x5A
    private val TELEGRAM_BYTES = intArrayOf(
        ${encodedTelegram.join(', ')}
    )

    // Paste your release keystore SHA-256 hex (uppercase, no colons) before shipping release builds
    private const val EXPECTED_SIGNATURE_SHA256 = "${config.security.expectedSignatureSha256}"

    private val KNOWN_MOD_PACKAGES = listOf(
        "bin.mt.plus",
        "bin.mt.plus.canary",
        "com.gmail.heagoo.apkeditor",
        "com.gmail.heagoo.apkeditor.pro",
        "com.applisto.appcloner",
        "ru.aaaaaaci.installer",
        "com.chelpus.lackypatch"
    )

    fun getLockedTelegramUrl(): String {
        val sb = StringBuilder(TELEGRAM_BYTES.size)
        for (b in TELEGRAM_BYTES) {
            sb.append((b xor XOR_KEY).toChar())
        }
        return sb.toString()
    }

    fun enforceOrCrash(context: Context) {
        val tampered = buildList {
            if (${config.security.signatureCheckEnabled} && !verifySignature(context)) {
                add("SIGNATURE_MISMATCH")
            }
            if (${config.security.blockModToolsEnabled} && hasModToolsInstalled(context)) {
                add("MOD_TOOL_DETECTED")
            }
            if (${config.security.antiDebugEnabled} && isDebuggerAttached()) {
                add("DEBUGGER_ATTACHED")
            }
            if (${config.security.fridaHookDetection} && hasFridaArtifacts()) {
                add("HOOK_FRAMEWORK_DETECTED")
            }
        }

        if (tampered.isNotEmpty() && ${config.security.crashOnTamper}) {
            Process.killProcess(Process.myPid())
            exitProcess(1)
        }
    }

    private fun verifySignature(context: Context): Boolean {
        if (EXPECTED_SIGNATURE_SHA256.startsWith("REPLACE_WITH")) {
            return true
        }
        return try {
            val pm = context.packageManager
            val signatures = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                val info = pm.getPackageInfo(
                    context.packageName,
                    PackageManager.GET_SIGNING_CERTIFICATES
                )
                info.signingInfo?.apkContentsSigners ?: emptyArray()
            } else {
                @Suppress("DEPRECATION")
                pm.getPackageInfo(context.packageName, PackageManager.GET_SIGNATURES).signatures
                    ?: emptyArray()
            }
            val digest = MessageDigest.getInstance("SHA-256")
            signatures.any { sig ->
                val hash = digest.digest(sig.toByteArray())
                    .joinToString("") { "%02X".format(it) }
                hash.equals(EXPECTED_SIGNATURE_SHA256.replace(":", "").trim(), ignoreCase = true)
            }
        } catch (_: Throwable) {
            false
        }
    }

    private fun hasModToolsInstalled(context: Context): Boolean {
        val pm = context.packageManager
        return KNOWN_MOD_PACKAGES.any { pkgName ->
            try {
                pm.getPackageInfo(pkgName, 0)
                true
            } catch (_: PackageManager.NameNotFoundException) {
                false
            }
        }
    }

    private fun isDebuggerAttached(): Boolean {
        return Debug.isDebuggerConnected() || Debug.waitingForDebugger()
    }

    private fun hasFridaArtifacts(): Boolean {
        return try {
            val maps = File("/proc/self/maps").readText()
            maps.contains("frida", ignoreCase = true) ||
                maps.contains("xposed", ignoreCase = true) ||
                maps.contains("substrate", ignoreCase = true)
        } catch (_: Throwable) {
            false
        }
    }
}
`;

  const mainActivityKt = `package ${pkg}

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
    const val APP_NAME = "${config.appName.replace(/"/g, '\\"')}"
    const val LOGO_URL = "${config.logoUrl.replace(/"/g, '\\"')}"
    const val REQUIRE_PASSWORD = ${config.requirePassword}
    val VALID_KEYS = setOf(${activeKeyList})

    val DEFAULT_SENSITIVITY = PhoneSpec(
        "Universal",
        "RED X Standard",
        ${base?.general ?? 192},
        ${base?.redDot ?? 176},
        ${base?.scope2x ?? 162},
        ${base?.scope4x ?? 146},
        ${base?.sniperScope ?? 98},
        ${base?.freeLook ?? 160},
        ${base?.recommendedDpi ?? 560},
        ${base?.fireButtonSize ?? 49}
    )

    val PHONES = listOf(
${phoneKotlinItems}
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
        if (${config.security.autoTelegramOnLaunch} && !telegramLaunchedOnce) {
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
`;

  const floatingServiceKt = `package ${pkg}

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
                "${config.appName} Overlay",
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
            text = "\${AppConfigStore.APP_NAME} · \${activeSpec.model}"
            textSize = 15f
            setTextColor(Color.WHITE)
            setPadding(0, 0, 0, 18)
        })

        container.addView(TextView(this).apply {
            text = "GEN: \${activeSpec.general}  |  DOT: \${activeSpec.redDot}  |  2X: \${activeSpec.scope2x}\\n" +
                "4X: \${activeSpec.scope4x}  |  AWM: \${activeSpec.sniper}  |  LOOK: \${activeSpec.freeLook}\\n" +
                "DPI: \${activeSpec.dpi}  |  FIRE BTN: \${activeSpec.fireBtn}%"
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
`;

  const crosshairKt = `package ${pkg}

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.view.View

class CrosshairOverlayView(context: Context) : View(context) {
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#F43F5E")
        strokeWidth = 5f
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
    }
    private val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#F43F5E")
        style = Paint.Style.FILL
    }
    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val cx = width / 2f
        val cy = height / 2f
        val gap = 12f
        val len = 26f
        canvas.drawLine(cx - gap - len, cy, cx - gap, cy, paint)
        canvas.drawLine(cx + gap, cy, cx + gap + len, cy, paint)
        canvas.drawLine(cx, cy - gap - len, cx, cy - gap, paint)
        canvas.drawLine(cx, cy + gap, cx, cy + gap + len, paint)
        canvas.drawCircle(cx, cy, 4f, dotPaint)
    }
}
`;

  const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${config.appName}</string>
</resources>
`;

  const stylesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.RedXSensi" parent="Theme.Material3.Dark.NoActionBar">
        <item name="android:windowBackground">#09090B</item>
        <item name="colorPrimary">#E11D48</item>
    </style>
</resources>
`;

  const readme = `# ${config.appName} — Android APK Project (apz/ & APKs/)

Push this directory to GitHub \`main\` branch and GitHub Actions will compile the Android APK automatically and save it straight into both **\`apz/\`** and **\`APKs/\`** folders!

Included:
- Automatic Telegram open on launch (\`${config.telegramUrl}\`) with automatic return to Login.
- Optional password lock + clipboard Paste button.
- Unified baseline sensitivity + ${PHONE_CATALOG.length} unique phone profiles (unique DPI, Fire Button %, and scope values).
- Floating rotating-ring logo bubble + lockable Fire Button ring with movable Lock/Unlock control.
- IntegrityGuard.kt SHA-256 signature verification, MT Manager/APK Editor detection, anti-debug & Frida checks.
`;

  return [
    {
      path: '.github/workflows/build-apk.yml',
      language: 'yaml',
      description: 'Auto-builds the APK on push and saves it directly into apz/ and APKs/',
      content: workflowYaml,
    },
    {
      path: `app/src/main/java/${pkgPath}/IntegrityGuard.kt`,
      language: 'kotlin',
      description: 'SHA-256 signature guard, mod-tool checks, XOR-locked Telegram URL, and crash-on-tamper',
      content: integrityGuardKt,
    },
    {
      path: `app/src/main/java/${pkgPath}/MainActivity.kt`,
      language: 'kotlin',
      description: 'Auto Telegram launch, Paste login screen, 36 unique phone specs, and overlay launcher',
      content: mainActivityKt,
    },
    {
      path: `app/src/main/java/${pkgPath}/FloatingWindowService.kt`,
      language: 'kotlin',
      description: 'Draggable rotating logo bubble + lockable Fire Button ring with movable Lock control',
      content: floatingServiceKt,
    },
    {
      path: `app/src/main/java/${pkgPath}/CrosshairOverlayView.kt`,
      language: 'kotlin',
      description: 'Native Android Canvas aiming crosshair overlay',
      content: crosshairKt,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      description: 'Overlay, Internet, and Foreground Service permissions',
      content: manifestXml,
    },
    {
      path: 'app/build.gradle.kts',
      language: 'kotlin',
      description: 'Module Gradle config with R8 minification & Coil image loader',
      content: appBuildGradle,
    },
    {
      path: 'app/proguard-rules.pro',
      language: 'text',
      description: 'R8 obfuscation rules protecting IntegrityGuard',
      content: proguardRules,
    },
    {
      path: 'build.gradle.kts',
      language: 'kotlin',
      description: 'Top-level Gradle plugins config',
      content: rootBuildGradle,
    },
    {
      path: 'settings.gradle.kts',
      language: 'kotlin',
      description: 'Project repositories and module include',
      content: settingsGradle,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      language: 'xml',
      description: 'App display name resource',
      content: stringsXml,
    },
    {
      path: 'app/src/main/res/values/styles.xml',
      language: 'xml',
      description: 'Dark crimson Material 3 theme',
      content: stylesXml,
    },
    {
      path: 'README.md',
      language: 'markdown',
      description: 'GitHub Actions APK build instructions for apz/ and APKs/',
      content: readme,
    },
  ];
}

export async function downloadAndroidProjectZip(
  config: AppConfig,
  files: ExportFile[]
): Promise<void> {
  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.path, file.content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${config.appName.replace(/\s+/g, '-')}-Android-APK-Project.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
