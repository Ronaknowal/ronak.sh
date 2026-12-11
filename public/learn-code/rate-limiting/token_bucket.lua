-- Token bucket checked and charged in one atomic step inside Redis.
-- KEYS[1]  hash holding the bucket: fields "level" and "t" (microseconds)
-- ARGV[1]  cost in tokens        ARGV[2] capacity in tokens
-- ARGV[3]  refill in tokens per second
-- Returns {1, level_left} when accepted, {0, retry_after_ms} when short,
-- and {-1, 0} when the cost exceeds the capacity.
local cost = tonumber(ARGV[1])
local capacity = tonumber(ARGV[2])
local rate = tonumber(ARGV[3])
if cost > capacity then
  return {-1, 0}
end

-- The store's own clock, so every gateway is measured against one time source.
-- Allowed in scripts that write since Redis 5 (effects replication).
local now_parts = redis.call('TIME')
local now = tonumber(now_parts[1]) * 1000000 + tonumber(now_parts[2])

local stored = redis.call('HMGET', KEYS[1], 'level', 't')
local level = tonumber(stored[1]) or capacity
local last = tonumber(stored[2]) or now
if now > last then
  level = math.min(capacity, level + (now - last) * rate / 1000000)
end

local result
if level >= cost then
  level = level - cost
  result = {1, math.floor(level)}
else
  result = {0, math.ceil((cost - level) * 1000 / rate)}
end
redis.call('HSET', KEYS[1], 'level', tostring(level), 't', tostring(now))
-- An idle bucket refills completely after capacity / rate seconds; drop it then.
redis.call('PEXPIRE', KEYS[1], math.ceil(capacity * 1000 / rate) + 1000)
return result
