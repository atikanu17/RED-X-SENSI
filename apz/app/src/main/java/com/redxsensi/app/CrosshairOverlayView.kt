package com.redxsensi.app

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
