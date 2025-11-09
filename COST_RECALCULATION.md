# Cost Recalculation with Updated Assumptions

## New Assumptions
- **100,000 registered users**
- **10% daily active users (DAU):** 10,000 users/day
- **2 sessions per user per day** (was 2 per week - 7x increase!)
- **20-minute average session duration**
- **Peak hours:** 8-10 AM, 12-2 PM, 5-7 PM (UCLA class schedule)

---

## Monthly Usage Calculations

### Sessions
- **Daily sessions:** 10,000 DAU × 2 sessions/day = **20,000 sessions/day**
- **Monthly sessions:** 20,000 × 30 days = **600,000 sessions/month**
- **Peak concurrent sessions:** ~3,000-5,000 during peak hours

### Firestore Reads

**Matching Queries:**
- Each user checks for matches ~4 times per session
- Reads per query: 100 (with limit)
- **Daily matching reads:** 10,000 users × 2 sessions × 4 checks × 100 reads = **8M reads/day**
- **Monthly matching reads:** 8M × 30 = **240M reads/month** ⚠️

**User Profile Reads:**
- Each user profile read ~5 times per day
- **Daily user reads:** 10,000 users × 5 reads = 50k reads/day
- **Monthly user reads:** 50k × 30 = **1.5M reads/month**

**Session Reads:**
- Reading active sessions, match details, etc.
- **Monthly session reads:** ~500k reads/month

**Total Reads:** ~242M reads/month
- **Cost:** $0.06 per 100k reads
- **Read cost:** $145/month

### Firestore Writes

**Session Creation:**
- **Monthly session writes:** 600,000 writes/month

**Location Updates:**
- Updates every 30 seconds OR 50 meters
- Average 20-minute session = ~40 updates per session
- **Monthly location writes:** 600,000 sessions × 40 updates = **24M writes/month** ⚠️

**Match Creation:**
- Assuming ~20% match rate
- **Monthly match writes:** 600,000 sessions × 0.2 = 120k writes/month

**User Creation:**
- New users: ~5k/month (assuming growth)

**Total Writes:** ~24.7M writes/month
- **Cost:** $0.18 per 100k writes
- **Write cost:** $44/month

### Storage

**User Documents:**
- 100k users × 1KB = 100MB

**Session Documents:**
- 600k sessions/month × 500 bytes = 300MB
- Keep last 3 months = 900MB

**Match Documents:**
- 120k matches/month × 200 bytes = 24MB
- Keep last 6 months = 144MB

**Total Storage:** ~1GB
- **Cost:** $0.18 per GB/month
- **Storage cost:** $0.18/month

---

## Total Firebase Costs

### With Current Optimizations
- **Reads:** $145/month
- **Writes:** $44/month
- **Storage:** $0.18/month
- **Auth:** $0/month (within free tier)
- **Total:** ~$189/month ✅

### Without Query Limit (limit(100))
- **Matching reads:** 10k users × 2 sessions × 4 checks × 5,000 sessions = **400M reads/day**
- **Monthly matching reads:** 400M × 30 = **12 BILLION reads/month** ❌
- **Read cost:** $7,200/month ❌❌❌
- **Total:** ~$7,250/month

### Without Location Optimization
- **Location writes:** 600k sessions × 240 updates = **144M writes/month**
- **Write cost:** $259/month
- **Total:** ~$400/month

---

## Cost Breakdown by User Count

| Users | DAU | Sessions/Month | Reads/Month | Writes/Month | Monthly Cost |
|-------|-----|----------------|-------------|--------------|--------------|
| 1k    | 100 | 6k            | 2.4M        | 247k         | $2           |
| 10k   | 1k  | 60k           | 24M         | 2.5M         | $19          |
| 50k   | 5k  | 300k          | 120M        | 12.3M        | $95          |
| 100k  | 10k | 600k          | 242M        | 24.7M        | $189         |
| 500k  | 50k | 3M            | 1.2B        | 123M         | $945         |
| 1M    | 100k| 6M            | 2.4B        | 247M         | $1,890       |

---

## Key Insights

### 1. Session Frequency is Critical
- **2 sessions/day vs 2 sessions/week = 7x more usage**
- Costs scale linearly with session frequency
- At 100k users: $189/month (vs $15/month with 2/week)

### 2. Query Limit is Still Critical
- Without `limit(100)`: $7,200/month vs $189/month
- **38x cost difference!**

### 3. Location Updates Are Manageable
- With 30s/50m throttling: $44/month
- Without throttling: $259/month
- Still reasonable with optimization

### 4. Reads Dominate Costs
- Reads: $145/month (77% of total)
- Writes: $44/month (23% of total)
- Storage: $0.18/month (negligible)

---

## Further Optimizations Needed

### For 2 Sessions/Day Usage Pattern

**1. Implement Cloud Functions for Matching (HIGH PRIORITY)**
- Current: Fetch 100 sessions, filter client-side
- Optimized: Server-side filtering, return only matches
- **Savings:** Reduce reads by 80% = **$116/month savings**
- **New total:** ~$73/month

**2. Add React Query Caching**
- Cache user profiles (already done)
- Cache session lists for 30 seconds
- **Savings:** Reduce redundant reads by 30% = **$43/month savings**

**3. Implement Geohash Queries**
- Use geohash for location-based filtering
- Reduces candidate pool before fetching
- **Savings:** Reduce reads by 50% = **$72/month savings**

**4. Batch Location Updates**
- Batch multiple updates into single write
- Only write if location changed significantly
- **Savings:** Reduce writes by 40% = **$18/month savings**

### With All Optimizations

**Optimized Costs:**
- Reads: $29/month (with caching + geohash + Cloud Functions)
- Writes: $26/month (with batching)
- Storage: $0.18/month
- **Total:** ~$55/month ✅

**Savings:** $134/month (71% reduction)

---

## Cost Comparison

| Scenario | Monthly Cost | Annual Cost |
|----------|-------------|-------------|
| No optimizations | $7,250 | $87,000 |
| Current (with limit + location throttle) | $189 | $2,268 |
| Fully optimized | $55 | $660 |

---

## Recommendations

### Immediate (Already Done)
✅ Query limit (`limit(100)`)
✅ Location update throttling (30s/50m)
✅ Debouncing

### Before 10k Users
1. Implement Cloud Functions for server-side matching
2. Add Firestore composite indexes
3. Enable geohash queries

### Before 50k Users
1. Implement aggressive caching
2. Batch location updates
3. Consider Supabase migration (could save 30-40%)

---

## Bottom Line

**With 2 sessions/day per user:**
- **Current setup:** ~$189/month at 100k users ✅ (Still very reasonable!)
- **Fully optimized:** ~$55/month at 100k users ✅
- **Without optimizations:** $7,250/month ❌

**The optimizations are critical** - without them, costs explode. With them, even at 2 sessions/day, you're looking at under $200/month.

