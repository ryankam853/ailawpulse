# Daily Restart Strategy for Law Firm Backend

## Recommended Schedule:
- **Daily restart time**: 3:00 AM (low usage period)
- **Weekend maintenance**: Saturday 2:00 AM (full system maintenance)
- **Emergency restart**: When memory usage > 800MB

## Implementation Options:

### Option 1: Manual Daily Restart
1. Set a reminder for 3:00 AM daily
2. Run: powershell -ExecutionPolicy Bypass -File safe-restart.ps1
3. Then: npm run dev
4. Verify: curl http://localhost:3000/api/health

### Option 2: Automated with Task Scheduler (Advanced)
1. Create batch file: restart-backend.bat
2. Set Windows Task Scheduler to run daily at 3:00 AM
3. Monitor logs in restart-log.txt

### Option 3: Docker with Restart Policy (Future)
- Configure Docker with automatic restart on failure
- Set memory limits and health checks
- Automatic rollback on startup failure

## Monitoring Integration:
- Memory alerts will be logged to memory-alerts.log
- Performance dashboard shows real-time memory usage
- Set up email notifications for critical alerts (future enhancement)

## Emergency Procedures:
If memory usage exceeds 1GB:
1. Immediately run safe-restart.ps1
2. Check memory-alerts.log for patterns
3. Consider increasing server resources
4. Review code for memory leaks
