package com.tradingwithmkt.maxotcpro

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.PixelFormat
import android.graphics.RectF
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
import android.widget.ScrollView
import android.widget.TextView
import kotlin.math.max
import kotlin.math.min

class FloatingOverlayService : Service() {
    private lateinit var wm: WindowManager
    private var bubble: View? = null
    private var panel: View? = null
    private val handler = Handler(Looper.getMainLooper())
    private var scanning = false
    private var scanStep = 0
    private val scanLabels = arrayOf("Checking demo trend…", "Checking demo momentum…", "Checking demo volatility…", "Preparing demo chart…")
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

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

    private fun params(width: Int, height: Int, gravityValue: Int = Gravity.TOP or Gravity.START): WindowManager.LayoutParams {
        val type = if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else WindowManager.LayoutParams.TYPE_PHONE
        return WindowManager.LayoutParams(width, height, type, WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE, PixelFormat.TRANSLUCENT).apply {
            gravity = gravityValue
            x = dp(12)
            y = dp(220)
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
            elevation = dp(8).toFloat()
            setOnClickListener { if (panel == null) showPanel() else hidePanel() }
        }
        val p = params(dp(58), dp(58))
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
        val density = resources.displayMetrics.density
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(14), dp(16), dp(14))
            setBackgroundColor(Color.rgb(8, 20, 30))
        }
        val title = TextView(this).apply {
            text = "MAX OTC PRO V2  •  DEMO"
            textSize = 18f
            setTextColor(Color.rgb(244,197,66))
            setPadding(0, 0, 0, dp(8))
        }
        val scan = TextView(this).apply {
            tag="scan"; text="Ready — demo data only"; textSize=13f
            setTextColor(Color.rgb(0,230,118)); setPadding(0, dp(5), 0, dp(8))
        }
        val pair = TextView(this).apply {
            text = "EUR/USD OTC     •     TIMEFRAME 1 MIN\nDEMO PRICE CHART"
            textSize = 13f; setTextColor(Color.WHITE); setPadding(0, dp(6), 0, dp(6))
        }
        val chart = DemoCandleChart(this).apply {
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(235))
        }
        val details = TextView(this).apply {
            text = "DEMO TECHNICAL SUMMARY\nTrend: Sample sideways\nEMA 9 / 21: Demo values only\nRSI (14): Sample — 48\nMACD: Sample — Neutral\nSignal: WAIT (demo)\n\nThis chart uses generated sample candles. It is NOT live Quotex market data."
            textSize = 14f; setTextColor(Color.WHITE); setPadding(dp(4), dp(12), dp(4), dp(12))
        }
        val scanButton = Button(this).apply {
            text="START DEMO SCAN"
            setOnClickListener {
                scanning=true; scanStep=0; scan.text="Scanning demo indicators…"
                handler.removeCallbacks(scanTask); handler.post(scanTask)
                postDelayed({
                    scanning=false; handler.removeCallbacks(scanTask)
                    scan.text="DEMO SCAN COMPLETE — SAMPLE RESULT"
                }, 3800)
            }
        }
        val close = Button(this).apply { text="MINIMIZE"; setOnClickListener { hidePanel() } }
        root.addView(title); root.addView(scan); root.addView(pair); root.addView(chart); root.addView(details); root.addView(scanButton); root.addView(close)
        val scroll = ScrollView(this).apply {
            isFillViewport = true
            setBackgroundColor(Color.rgb(8, 20, 30))
            addView(root)
        }
        val screenWidth = resources.displayMetrics.widthPixels
        val screenHeight = resources.displayMetrics.heightPixels
        val p = params(screenWidth - dp(24), min((screenHeight * 0.82f).toInt(), dp(720))).apply {
            x = dp(8); y = dp(48)
            flags = WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
        }
        panel = scroll
        wm.addView(scroll, p)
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

private class DemoCandleChart(context: android.content.Context) : View(context) {
    private val grid = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(45, 62, 75); strokeWidth = 1f }
    private val up = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(0, 220, 130); style = Paint.Style.FILL }
    private val down = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(255, 82, 96); style = Paint.Style.FILL }
    private val wickUp = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(0, 220, 130); strokeWidth = 2f }
    private val wickDown = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(255, 82, 96); strokeWidth = 2f }
    private val label = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.LTGRAY; textSize = 11f }
    private val ema = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(255, 193, 7); strokeWidth = 2.5f; style = Paint.Style.STROKE }
    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        canvas.drawColor(Color.rgb(12, 29, 42))
        val left = 12f; val right = width - 12f; val top = 12f; val bottom = height - 24f
        for (i in 0..4) {
            val y = top + (bottom - top) * i / 4f
            canvas.drawLine(left, y, right, y, grid)
        }
        canvas.drawText("SAMPLE CANDLES", left, height - 6f, label)
        val count = 28
        val step = (right - left) / count
        val points = ArrayList<Float>()
        var previous = 0.52f
        for (i in 0 until count) {
            val drift = ((i * 17 % 11) - 5) / 100f
            val open = previous
            val close = (open + drift).coerceIn(0.18f, 0.82f)
            val high = min(0.9f, max(open, close) + (i % 4 + 2) / 100f)
            val low = max(0.1f, min(open, close) - (i % 3 + 2) / 100f)
            val x = left + step * (i + 0.5f)
            val yOpen = bottom - open * (bottom - top)
            val yClose = bottom - close * (bottom - top)
            val yHigh = bottom - high * (bottom - top)
            val yLow = bottom - low * (bottom - top)
            val bullish = close >= open
            canvas.drawLine(x, yHigh, x, yLow, if (bullish) wickUp else wickDown)
            val half = max(2f, step * 0.28f)
            canvas.drawRect(RectF(x-half, min(yOpen,yClose), x+half, max(yOpen,yClose).coerceAtLeast(min(yOpen,yClose)+3f)), if (bullish) up else down)
            points.add(yClose)
            previous = close
        }
        val path = android.graphics.Path()
        points.forEachIndexed { i, y -> val x=left+step*(i+0.5f); if (i==0) path.moveTo(x,y) else path.lineTo(x,y) }
        canvas.drawPath(path, ema)
    }
}
