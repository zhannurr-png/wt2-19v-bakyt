function createCache(ttl) {
    const items = new Map()
    return {
        get(key) {
        const item = items.get(key)
        if (!item || Date.now() - item.savedAt > ttl) {
            return null
        }
        return item.value
        },
        set(key, value) {
        items.set(key, { value, savedAt: Date.now() })
        }
    }
}

module.exports = createCache