package com.redxsensi.app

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
        50, 46, 46, 42, 41, 96, 117, 117, 46, 116, 55, 63, 117, 53, 52, 54, 35, 5, 46, 63, 63, 52, 63, 34, 104
    )

    // Paste your release keystore SHA-256 hex (uppercase, no colons) before shipping release builds
    private const val EXPECTED_SIGNATURE_SHA256 = "REPLACE_WITH_YOUR_RELEASE_KEYSTORE_SHA256_FINGERPRINT"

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
            if (true && !verifySignature(context)) {
                add("SIGNATURE_MISMATCH")
            }
            if (true && hasModToolsInstalled(context)) {
                add("MOD_TOOL_DETECTED")
            }
            if (true && isDebuggerAttached()) {
                add("DEBUGGER_ATTACHED")
            }
            if (true && hasFridaArtifacts()) {
                add("HOOK_FRAMEWORK_DETECTED")
            }
        }

        if (tampered.isNotEmpty() && true) {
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
