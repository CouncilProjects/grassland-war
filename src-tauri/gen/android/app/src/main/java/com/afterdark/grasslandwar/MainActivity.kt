package com.afterdark.grasslandwar

import android.os.Bundle
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : TauriActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        // 1. MUST be called first so Tauri initializes properly
        super.onCreate(savedInstanceState)

        // 2. Enable edge-to-edge
        enableEdgeToEdge()

        // 3. Configure the Window Insets Controller
        val windowInsetsController = WindowCompat.getInsetsController(window, window.decorView)

        // Defines behavior: swiping from the edge temporarily reveals the bars
        windowInsetsController.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE

        // 4. ACTUALLY HIDE THE BARS ON STARTUP
        windowInsetsController.hide(WindowInsetsCompat.Type.systemBars())
    }
}
