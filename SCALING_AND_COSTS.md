# Scaling Walkify to 100k Users: Costs & Strategy

## Current Architecture

**Backend:** Firebase (Firestore + Authentication)  
**Frontend:** React Native + Expo  
**Matching:** Client-side algorithm  
**Location:** Coarse location updates (~50m quantization)

---

## Cost Breakdown for 100k Users

### Assumptions
- **100,000 registered users**
- **10% daily active users (DAU):** 10,000 users/day
- **30% weekly active users (WAU):** 30,000 users/week
- **Average user creates 2 walk sessions per week**
- **Average session duration:** 20 minutes
- **Peak hours:** 8-10 AM, 12-2 PM, 5-7 PM (UCLA class schedule)

---

## Firebase Costs (2024 Pricing)

### 1. Firestore Database

**Reads:**
- Matching query: ~50 reads per user per session (fetching all open sessions)
- User profile reads: ~5 reads per user per day
- **Estimated monthly reads:** ~150M reads
- **Cost:** $0.06 per 100k reads
- **Monthly cost:** ~$90

**Writes:**
- Session creation: 1 write
- Location updates: ~10 updates per 20-min session
- User creation: 1 write per new user
- Match creation: 1 write per match
- **Estimated monthly writes:** ~50M writes
- **Cost:** $0.18 per 100k writes
- **Monthly cost:** ~$90

**Storage:**
- User docs: ~1KB each = 100MB
- Session docs: ~500 bytes each, ~2M sessions/month = 1GB
- Match docs: ~200 bytes each, ~100k matches/month = 20MB
- **Total storage:** ~1.2GB
- **Cost:** $0.18 per GB/month
- **Monthly cost:** ~$0.22

**Firestore Total: ~$180/month**

### 2. Firebase Authentication

- **Monthly active users:** 30,000
- **Free tier:** 50,000 MAU free
- **Cost:** $0.0055 per MAU over 50k
- **At 100k users:** Still free (if 30k MAU)

**Auth Total: $0/month** (within free tier)

### 3. Firebase Functions (if added)

- **Invocations:** ~10M/month
- **Compute time:** ~100k GB-seconds
- **Cost:** ~$40/month

**Functions Total: ~$40/month** (if implemented)

### 4. Network/Data Transfer

- Firestore egress: ~50GB/month
- **Cost:** ~$5/month

---

## Total Firebase Costs

**Current setup (no Cloud Functions):**
- **Monthly:** ~$185/month
- **Annual:** ~$2,220/year

**With Cloud Functions:**
- **Monthly:** ~$225/month
- **Annual:** ~$2,700/year

---

## Scaling Challenges at 100k Users

### 1. ⚠️ CRITICAL: Matching Query Performance

**Current Problem:**
```typescript
// This fetches ALL open sessions every time!
const allSessions = await queryOpenSessions([
  where('departAt', '>=', Timestamp.fromDate(minTime)),
  where('departAt', '<=', Timestamp.fromDate(maxTime)),
]);
```

**At 100k users:**
- Peak hours: ~5,000 concurrent open sessions
- Each user fetches ALL 5,000 sessions
- 10,000 DAU × 50 reads = **500,000 reads per day**
- **Cost explosion!**

**Solution:**
- Add Firestore composite indexes
- Use geohash for location queries
- Implement server-side matching (Cloud Functions)
- Limit query results client-side first

### 2. Location Update Frequency

**Current:** Updates every few seconds during active session
- At peak: 5,000 active sessions × 10 updates/hour = 50,000 writes/hour
- **Monthly:** ~36M writes

**Optimization:**
- Reduce update frequency (every 30 seconds instead of 5)
- Batch updates
- Only update if location changed significantly

### 3. Client-Side Filtering Bottleneck

**Current:** Fetch all sessions, filter client-side
- Downloads unnecessary data
- Slow on low-end devices
- Wastes bandwidth

**Solution:** Server-side filtering with Cloud Functions

---

## Optimization Strategies

### Immediate (Before 10k users)

1. **Add Firestore Indexes**
   ```javascript
   // Composite index for matching queries
   {
     collectionGroup: 'walkSessions',
     fields: [
       { fieldPath: 'status', order: 'ASCENDING' },
       { fieldPath: 'departAt', order: 'ASCENDING' },
       { fieldPath: 'coarsePos.latQ', order: 'ASCENDING' }
     ]
   }
   ```

2. **Limit Query Results**
   ```typescript
   query(collection(db, 'walkSessions'), 
     where('status', '==', 'open'),
     where('departAt', '>=', minTime),
     where('departAt', '<=', maxTime),
     limit(100)  // Limit results
   );
   ```

3. **Implement Geohashing**
   - Use geohash for location-based queries
   - More efficient than fetching all sessions

### Medium-Term (10k-50k users)

1. **Add Cloud Functions for Matching**
   - Server-side matching algorithm
   - Reduces client reads by 90%
   - Estimated cost savings: $50-80/month

2. **Implement Caching**
   - Cache user profiles (React Query already does this)
   - Cache popular destinations
   - Reduce redundant reads

3. **Batch Location Updates**
   - Combine multiple updates
   - Reduce write operations

### Long-Term (50k+ users)

1. **Consider Alternative Backend**
   - **Supabase:** Similar to Firebase, often cheaper
   - **AWS Amplify:** More control, potentially cheaper at scale
   - **Custom Backend:** Lowest cost, but more maintenance

2. **Implement CDN for Static Assets**
   - Expo EAS hosting
   - Cloudflare

3. **Database Optimization**
   - Archive old sessions
   - Partition data by date/region
   - Consider PostgreSQL for complex queries

---

## Cost Projections

### Conservative Scenario (with optimizations)

| Users | Monthly Firebase Cost | Annual Cost |
|-------|----------------------|-------------|
| 1k    | $5                   | $60         |
| 10k   | $50                  | $600        |
| 50k   | $150                 | $1,800      |
| 100k  | $250                 | $3,000      |
| 500k  | $800                 | $9,600      |
| 1M    | $1,500               | $18,000     |

### Without Optimizations (current code)

| Users | Monthly Firebase Cost | Annual Cost |
|-------|----------------------|-------------|
| 1k    | $10                  | $120        |
| 10k   | $150                 | $1,800      |
| 50k   | $1,200               | $14,400     |
| 100k  | $3,000+              | $36,000+    |

**⚠️ Without optimizations, costs scale exponentially!**

---

## Critical Optimizations Needed

### 1. Fix Matching Query (HIGH PRIORITY)

**Current Code Issue:**
```typescript
// matches.tsx line 60-63
const allSessions = await queryOpenSessions([
  where('departAt', '>=', Timestamp.fromDate(minTime)),
  where('departAt', '<=', Timestamp.fromDate(maxTime)),
]);
// Then filters client-side - downloads everything!
```

**Fix:**
```typescript
// Add geohash to sessions
// Query by geohash prefix + time window
// Limit results server-side
```

### 2. Reduce Location Update Frequency

**Current:** Updates continuously
**Optimized:** Update every 30 seconds or when significant movement

### 3. Add Composite Indexes

Create Firestore indexes for common queries

---

## Cost Optimization Roadmap

### Phase 1: Immediate (This Week)
- [ ] Add `limit()` to matching queries
- [ ] Reduce location update frequency
- [ ] Add Firestore composite indexes
- **Savings:** ~60% reduction in reads

### Phase 2: Short-Term (This Month)
- [ ] Implement geohashing for location queries
- [ ] Add Cloud Functions for server-side matching
- [ ] Implement caching strategy
- **Savings:** Additional 70% reduction

### Phase 3: Medium-Term (Next Quarter)
- [ ] Consider Supabase migration (if cost-effective)
- [ ] Implement data archiving
- [ ] Add monitoring and alerting
- **Savings:** Optimize for growth

---

## Alternative Backend Options

### Supabase (PostgreSQL-based)
- **Firestore equivalent:** Postgres database
- **Cost:** ~$25/month base + usage
- **At 100k users:** ~$150-200/month
- **Pros:** More flexible queries, often cheaper
- **Cons:** Requires migration

### AWS Amplify
- **Cost:** Pay-as-you-go
- **At 100k users:** ~$200-300/month
- **Pros:** More control, AWS ecosystem
- **Cons:** More complex setup

### Custom Backend (Node.js + PostgreSQL)
- **Infrastructure:** AWS/GCP servers
- **At 100k users:** ~$100-150/month
- **Pros:** Full control, lowest cost
- **Cons:** Requires backend development, maintenance

---

## Monitoring & Alerts

Set up Firebase monitoring:
- Firestore read/write quotas
- Cost alerts at $50, $100, $200 thresholds
- Query performance monitoring
- Active session counts

---

## Summary: Costs at 100k Users

**With Current Code (No Optimizations):**
- **Monthly:** $3,000-5,000/month
- **Annual:** $36,000-60,000/year
- **Risk:** Exponential cost growth

**With Optimizations:**
- **Monthly:** $200-300/month
- **Annual:** $2,400-3,600/year
- **Savings:** 90%+ cost reduction

**Recommendation:** Implement optimizations BEFORE reaching 10k users to avoid cost surprises.

