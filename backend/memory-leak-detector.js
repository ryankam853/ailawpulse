#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { performance } = require('perf_hooks');

/**
 * 內存洩漏檢測和分析工具
 */
class MemoryLeakDetector {
    constructor() {
        this.startTime = Date.now();
        this.initialMemory = process.memoryUsage();
        this.memorySnapshots = [];
        this.checkInterval = null;
        this.reportFile = path.join(__dirname, 'memory-leak-report.json');
    }

    // 獲取格式化的內存使用信息
    getFormattedMemory(memUsage = process.memoryUsage()) {
        return {
            rss: Math.round(memUsage.rss / 1024 / 1024),
            heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
            heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
            external: Math.round(memUsage.external / 1024 / 1024),
            arrayBuffers: Math.round(memUsage.arrayBuffers / 1024 / 1024),
            timestamp: new Date().toISOString()
        };
    }

    // 檢測內存洩漏
    detectLeaks() {
        console.log('🔍 Memory Leak Detection Report');
        console.log('================================');

        const currentMemory = process.memoryUsage();
        const formatted = this.getFormattedMemory(currentMemory);

        console.log('\n📊 Current Memory Usage:');
        console.log(`RSS (Resident Set Size): ${formatted.rss} MB`);
        console.log(`Heap Total: ${formatted.heapTotal} MB`);
        console.log(`Heap Used: ${formatted.heapUsed} MB`);
        console.log(`External: ${formatted.external} MB`);
        console.log(`Array Buffers: ${formatted.arrayBuffers} MB`);

        // 計算與初始狀態的差異
        const initialFormatted = this.getFormattedMemory(this.initialMemory);
        const diffRss = formatted.rss - initialFormatted.rss;
        const diffHeap = formatted.heapUsed - initialFormatted.heapUsed;

        console.log('\n📈 Memory Growth Since Start:');
        console.log(`RSS Growth: ${diffRss > 0 ? '+' : ''}${diffRss} MB`);
        console.log(`Heap Growth: ${diffHeap > 0 ? '+' : ''}${diffHeap} MB`);

        // 內存洩漏警告
        if (formatted.heapUsed > 100) {
            console.log('\n🚨 WARNING: High heap usage detected!');
            this.analyzeHeapUsage();
        }

        if (diffHeap > 50) {
            console.log('\n🔴 CRITICAL: Significant heap growth detected!');
            console.log('   This may indicate a memory leak.');
        }

        // V8 堆統計
        try {
            if (global.gc) {
                console.log('\n🧹 Running garbage collection...');
                global.gc();
                const afterGC = this.getFormattedMemory();
                console.log(`Heap after GC: ${afterGC.heapUsed} MB`);
            }
        } catch (error) {
            console.log('\n⚠️  Garbage collection not available (run with --expose-gc)');
        }

        return formatted;
    }

    // 分析堆使用情況
    analyzeHeapUsage() {
        try {
            // 獲取V8堆統計
            if (process.versions && process.versions.v8) {
                console.log('\n🔧 Heap Analysis:');
                
                const heapStats = process.memoryUsage();
                const heapPercentage = (heapStats.heapUsed / heapStats.heapTotal * 100).toFixed(1);
                console.log(`Heap utilization: ${heapPercentage}%`);
                
                if (heapPercentage > 80) {
                    console.log('🔴 CRITICAL: Heap utilization over 80%');
                } else if (heapPercentage > 60) {
                    console.log('🟡 WARNING: High heap utilization');
                }
            }
        } catch (error) {
            console.log('Unable to analyze heap:', error.message);
        }
    }

    // 生成內存使用建議
    generateRecommendations(memData) {
        console.log('\n💡 Recommendations:');

        if (memData.heapUsed > 200) {
            console.log('🔴 CRITICAL ACTIONS:');
            console.log('   1. Restart the application immediately');
            console.log('   2. Investigate large object allocations');
            console.log('   3. Check for unclosed database connections');
        } else if (memData.heapUsed > 100) {
            console.log('🟡 PERFORMANCE ACTIONS:');
            console.log('   1. Monitor memory usage trends');
            console.log('   2. Review recent code changes');
            console.log('   3. Consider implementing memory limits');
        } else {
            console.log('✅ Memory usage is within normal range');
        }

        console.log('\n🛠️  General best practices:');
        console.log('   • Use streaming for large data processing');
        console.log('   • Implement connection pooling for databases');
        console.log('   • Clean up event listeners and timers');
        console.log('   • Use WeakMap/WeakSet for temporary references');
        console.log('   • Profile memory usage with Chrome DevTools');
    }

    // 開始持續監控
    startContinuousMonitoring(intervalMs = 30000) {
        console.log(`\n🔄 Starting continuous monitoring (${intervalMs}ms intervals)`);
        
        this.checkInterval = setInterval(() => {
            const memData = this.getFormattedMemory();
            this.memorySnapshots.push(memData);

            console.log(`\n[${memData.timestamp}] Memory: RSS=${memData.rss}MB, Heap=${memData.heapUsed}MB`);

            // 檢查是否需要警告
            if (memData.heapUsed > 150) {
                console.log('⚠️  High memory usage detected during monitoring!');
                this.detectLeaks();
            }

            // 保持快照數量在合理範圍
            if (this.memorySnapshots.length > 100) {
                this.memorySnapshots = this.memorySnapshots.slice(-50);
            }
        }, intervalMs);

        // 優雅退出處理
        process.on('SIGINT', () => {
            this.stopMonitoring();
        });

        return this.checkInterval;
    }

    // 停止監控
    stopMonitoring() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
            this.checkInterval = null;
        }

        this.saveReport();
        console.log('\n📊 Monitoring stopped. Report saved.');
        process.exit(0);
    }

    // 保存報告
    saveReport() {
        const report = {
            startTime: new Date(this.startTime).toISOString(),
            endTime: new Date().toISOString(),
            initialMemory: this.getFormattedMemory(this.initialMemory),
            finalMemory: this.getFormattedMemory(),
            snapshots: this.memorySnapshots,
            analysis: {
                duration: Date.now() - this.startTime,
                snapshotCount: this.memorySnapshots.length,
                maxHeapUsed: Math.max(...this.memorySnapshots.map(s => s.heapUsed)),
                avgHeapUsed: Math.round(this.memorySnapshots.reduce((sum, s) => sum + s.heapUsed, 0) / this.memorySnapshots.length)
            }
        };

        try {
            fs.writeFileSync(this.reportFile, JSON.stringify(report, null, 2));
            console.log(`📄 Report saved to: ${this.reportFile}`);
        } catch (error) {
            console.error('Failed to save report:', error.message);
        }
    }
}

// 命令行使用
if (require.main === module) {
    const detector = new MemoryLeakDetector();
    
    console.log('🚀 Memory Leak Detector for Lawfirm Backend');
    console.log('===========================================');
    
    // 立即檢測
    const memData = detector.detectLeaks();
    detector.generateRecommendations(memData);
    
    // 詢問是否開始持續監控
    const args = process.argv.slice(2);
    if (args.includes('--monitor') || args.includes('-m')) {
        detector.startContinuousMonitoring();
    } else {
        console.log('\n🔄 To start continuous monitoring, run:');
        console.log('   node memory-leak-detector.js --monitor');
        console.log('\n✅ One-time analysis complete.');
    }
}

module.exports = MemoryLeakDetector;
