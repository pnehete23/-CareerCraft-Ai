# Old API Deletion Plan

## ⚠️ DO NOT DELETE OLD APIs UNTIL ALL CHECKPOINTS ARE COMPLETE

### Pre-Deletion Checklist

#### Phase 1: Verification (Current - 2 weeks)
- [ ] All enhanced APIs tested in development
- [ ] Monitoring dashboard shows 100% success rate
- [ ] No fallback errors in logs
- [ ] All components updated to use enhanced APIs
- [ ] Performance improvements verified

#### Phase 2: Production Testing (2-4 weeks)
- [ ] Deploy with 10% rollout
- [ ] Monitor for 1 week - check error rates
- [ ] Increase to 50% rollout
- [ ] Monitor for 1 week - verify cost savings
- [ ] Increase to 100% rollout
- [ ] Monitor for 2 weeks - ensure stability

#### Phase 3: Final Verification (1 week)
- [ ] Check all server logs for old API usage
- [ ] Verify no external services use old endpoints
- [ ] Confirm all webhooks updated
- [ ] Database shows no references to old endpoints
- [ ] All environment variables updated

### Safe Deletion Process

1. **Create Deprecation Notices** (Week 5)
```javascript
// Add to each old API route
export async function POST(request) {
  console.warn('DEPRECATED: This API will be removed on [DATE]. Use /api/[name]-enhanced instead.')
  // ... existing code
}
```

2. **Add Monitoring** (Week 5)
```javascript
// Track usage of deprecated APIs
if (process.env.TRACK_DEPRECATED_APIS === 'true') {
  await logDeprecatedAPIUsage(request)
}
```

3. **Implement Redirects** (Week 6)
```javascript
// Redirect old APIs to enhanced versions
export async function POST(request) {
  if (process.env.REDIRECT_OLD_APIS === 'true') {
    return NextResponse.redirect('/api/[name]-enhanced')
  }
  // ... existing code
}
```

4. **Final Deletion** (Week 8)
- Archive old API files to `src/app/api/_archived/`
- Keep archived versions for 3 months
- Document deletion in changelog

### APIs to Delete (After Verification)

1. `/api/upskill/route.js` → Replaced by `/api/upskill-enhanced`
2. `/api/cover-letter/route.js` → Replaced by `/api/cover-letter-enhanced`
3. `/api/analyze-job/route.js` → Replaced by `/api/analyze-job-enhanced`
4. `/api/ats-optimizer/route.js` → Replaced by `/api/ats-optimizer-enhanced`

### Rollback Plan

If issues occur after deletion:
1. Restore from `_archived` folder
2. Revert environment variables
3. Clear CDN cache
4. Notify users of temporary rollback

### Monitoring After Deletion

- Monitor error rates for 48 hours
- Check user feedback channels
- Verify all features working
- Confirm cost savings maintained

## 📅 Recommended Timeline

- **Now - Week 2**: Development testing
- **Week 3-4**: Production rollout (gradual)
- **Week 5-6**: Full production usage
- **Week 7**: Add deprecation notices
- **Week 8**: Delete old APIs (if all checks pass)

## ⚠️ Final Warning

**DO NOT DELETE** until:
- 100% of traffic using enhanced APIs
- Zero errors for 2 weeks
- All external integrations updated
- Full backup available

Remember: It's better to keep old APIs for months than to break production for minutes!