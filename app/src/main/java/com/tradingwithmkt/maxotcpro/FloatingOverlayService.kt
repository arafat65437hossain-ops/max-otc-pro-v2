package com.tradingwithmkt.maxotcpro

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

class FloatingOverlayService : Service() {
    private lateinit var wm: WindowManager
    private var bubble: View? = null
    private var panel: View? = null
    private val handler = Handler(Looper.getMainLooper())
    private var scanning = false
    private var scanStep = 0
    private val scanLabels = arrayOf("Checking trend indicators…", "Checking momentum…", "Checking volatility…", "Preparing demo summary…")
    private val scanTask = object : Runnable {
        override fun run() {
            val label = panel?.findViewWithTag<TextView>("scan")
            if (scanning && label != null) {
                label.text = scanLabels[scanStep % scanLabels.size]
                scanStep++
                handler.postDelayed(this, 850)
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        wm = getSystemService(WINDOW_SERVICE) as WindowManager
        startForeground(7, makeNotification())
        showBubble()
    }

    private fun makeNotification(): Notification {
        val channelId = "max_otc_overlay"
        if (Build.VERSION.SDK_INT >= 26) {
            val channel = NotificationChannel(channelId, "MAX OTC Floating Panel", NotificationManager.IMPORTANCE_LOW)
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
        val builder = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, channelId) else Notification.Builder(this)
        return builder.setContentTitle("MAX OTC PRO V2")
            .setContentText("Floating demo panel is active")
            .setSmallIcon(android.R.drawable.ic_menu_info_details)
            .build()
    }

    private fun params(width: Int, height: Int, gravityValue: Int = Gravity.TOP or Gravity.START): WindowManager.LayoutParams {
        val type = if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else WindowManager.LayoutParams.TYPE_PHONE
        return WindowManager.LayoutParams(width, height, type, WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE, PixelFormat.TRANSLUCENT).apply {
            gravity = gravityValue
            x = 12
            y = 220
        }
    }

    private fun showBubble() {
        if (bubble != null) return
        val b = TextView(this).apply {
            text = "MAX"
            textSize = 14f
            gravity = Gravity.CENTER
            setTextColor(Color.BLACK)
            setBackgroundColor(Color.rgb(0, 230, 118))
            elevation = 12f
            setOnClickListener { if (panel == null) showPanel() else hidePanel() }
        }
        val p = params(58, 58)
        bubble = b
        wm.addView(b, p)
        b.setOnTouchListener(object : View.OnTouchListener {
            var sx = 0f; var sy = 0f; var ox = 0; var oy = 0; var moved = false
            override fun onTouch(v: View, e: MotionEvent): Boolean {
                when (e.action) {
                    MotionEvent.ACTION_DOWN -> { sx=e.rawX; sy=e.rawY; ox=p.x; oy=p.y; moved=false; return true }
                    MotionEvent.ACTION_MOVE -> { val dx=(e.rawX-sx).toInt(); val dy=(e.rawY-sy).toInt(); if (kotlin.math.abs(dx)+kotlin.math.abs(dy)>8) moved=true; p.x=ox+dx; p.y=oy+dy; wm.updateViewLayout(b,p); return true }
                    MotionEvent.ACTION_UP -> { if (!moved) { if (panel == null) showPanel() else hidePanel() }; return true }
                }
                return false
            }
        })
    }

    private fun showPanel() {
        if (panel != null) return
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(18, 16, 18, 16)
            setBackgroundColor(Color.rgb(8, 20, 30))
        }
        val title = TextView(this).apply { text="MAX OTC PRO V2  •  DEMO"; textSize=16f; setTextColor(Color.rgb(244,197,66)) }
        val scan = TextView(this).apply { tag="scan"; text="Ready to scan demo data"; textSize=13f; setTextColor(Color.rgb(0,230,118)); setPadding(0,14,0,10) }
        val summary = TextView(this).apply {
            text="EUR/USD OTC  |  1 MIN\n\nDEMO SIGNAL: WAIT\nEMA / RSI / MACD: sample only\n\nNot connected to Quotex or live prices."
            textSize=14f; setTextColor(Color.WHITE)
        }
        val scanButton = Button(this).apply {
            text="START DEMO SCAN"
            setOnClickListener {
                scanning = true
                scanStep = 0
                scan.text = "Scanning demo indicators…"
                handler.removeCallbacks(scanTask)
                handler.post(scanTask)
                postDelayed({ scanning=false; handler.removeCallbacks(scanTask); scan.text="DEMO SCAN COMPLETE — WAIT"; summary.text="EUR/USD OTC  |  1 MIN\n\nDEMO SIGNAL: WAIT\nEMA / RSI / MACD: sample only\n\nThis is not live market analysis." }, 3800)
            }
        }
        val close = Button(this).apply { text="MINIMIZE"; setOnClickListener { hidePanel() } }
        root.addView(title); root.addView(scan); root.addView(summary); root.addView(scanButton); root.addView(close)
        val p = params(300, WindowManager.LayoutParams.WRAP_CONTENT).apply { x=12; y=300; flags = WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL }
        panel = root
        wm.addView(root, p)
    }

    private fun hidePanel() {
        scanning=false
        handler.removeCallbacks(scanTask)
        panel?.let { wm.removeView(it) }
        panel=null
    }

    override fun onDestroy() {
        hidePanel()
        bubble?.let { wm.removeView(it) }
        bubble=null
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
