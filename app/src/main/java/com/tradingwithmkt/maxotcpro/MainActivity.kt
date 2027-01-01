package com.tradingwithmkt.maxotcpro

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import android.graphics.Color
import android.view.Gravity

class MainActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(28, 32, 28, 32)
            setBackgroundColor(Color.rgb(5, 10, 16))
        }
        val title = TextView(this).apply {
            text = "♛ MAX OTC PRO V2\nPOWERED BY TRADINGWITHMKT"
            textSize = 23f
            setTextColor(Color.rgb(244, 197, 66))
            gravity = Gravity.CENTER
        }
        val note = TextView(this).apply {
            text = "Floating overlay demo\n\nThe panel currently uses DEMO calculations only. It is not connected to Quotex or live market prices."
            textSize = 15f
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            setPadding(0, 28, 0, 28)
        }
        val start = Button(this).apply {
            text = "ENABLE FLOATING BUBBLE"
            setOnClickListener {
                if (!Settings.canDrawOverlays(this@MainActivity)) {
                    startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")))
                } else {
                    startService(Intent(this@MainActivity, FloatingOverlayService::class.java))
                    finish()
                }
            }
        }
        root.addView(title)
        root.addView(note)
        root.addView(start)
        setContentView(root)
    }
}
