import { describe, expect, it } from 'vitest'
import { findCredentials, handle } from './account-api.mjs'
import { memoryStore } from './memory-store.mjs'

const call = (store, op, body = {}, token, ip = '1.2.3.4') => handle(store, { op, body, token, ip })

describe('account api', () => {
  it('signs up, saves, loads and logs back in', async () => {
    const s = memoryStore()
    const { token, username } = await call(s, 'signup', { username: ' Plato ', password: 'chora123' })
    expect(username).toBe('plato')
    expect(await call(s, 'load', {}, token)).toEqual({ progress: null, updatedAt: 0 })
    await call(s, 'save', { progress: { xp: 5 } }, token)
    expect((await call(s, 'load', {}, token)).progress).toEqual({ xp: 5 })

    const again = await call(s, 'login', { username: 'PLATO', password: 'chora123' })
    expect(again.token).not.toBe(token)
    expect((await call(s, 'load', {}, again.token)).progress).toEqual({ xp: 5 })
  })

  it('never stores the password itself', async () => {
    const s = memoryStore()
    await call(s, 'signup', { username: 'plato', password: 'chora123' })
    expect(JSON.stringify([...s.data.values()].map((e) => e.value))).not.toContain('chora123')
  })

  it('rejects taken names, bad input and wrong passwords', async () => {
    const s = memoryStore()
    await call(s, 'signup', { username: 'plato', password: 'chora123' })
    await expect(call(s, 'signup', { username: 'plato', password: 'other123' })).rejects.toMatchObject({ status: 409 })
    await expect(call(s, 'signup', { username: 'a b', password: 'chora123' })).rejects.toMatchObject({ status: 400 })
    await expect(call(s, 'signup', { username: 'aristotle', password: '123' })).rejects.toMatchObject({ status: 400 })
    await expect(call(s, 'login', { username: 'plato', password: 'nope' })).rejects.toMatchObject({ status: 401 })
    await expect(call(s, 'login', { username: 'nobody', password: 'nope' })).rejects.toMatchObject({ status: 401 })
    await expect(call(s, 'load', {}, 'made-up-token')).rejects.toMatchObject({ status: 401 })
    await expect(call(s, 'load', {})).rejects.toMatchObject({ status: 401 })
  })

  it('locks a username after repeated wrong passwords', async () => {
    const s = memoryStore()
    await call(s, 'signup', { username: 'plato', password: 'chora123' })
    for (let i = 0; i < 10; i++) await call(s, 'login', { username: 'plato', password: 'x' }).catch(() => {})
    await expect(call(s, 'login', { username: 'plato', password: 'chora123' })).rejects.toMatchObject({ status: 429 })
  })

  it('logout ends one session; delete removes the account and every session', async () => {
    const s = memoryStore()
    const a = await call(s, 'signup', { username: 'plato', password: 'chora123' })
    const b = await call(s, 'login', { username: 'plato', password: 'chora123' })
    await call(s, 'logout', {}, a.token)
    await expect(call(s, 'load', {}, a.token)).rejects.toMatchObject({ status: 401 })
    await call(s, 'load', {}, b.token)

    await expect(call(s, 'delete', { password: 'wrong' }, b.token)).rejects.toMatchObject({ status: 401 })
    await call(s, 'delete', { password: 'chora123' }, b.token)
    await expect(call(s, 'load', {}, b.token)).rejects.toMatchObject({ status: 401 })
    await expect(call(s, 'login', { username: 'plato', password: 'chora123' })).rejects.toMatchObject({ status: 401 })
    // only rate-limit counters are left, no user, progress or session data
    expect([...s.data.keys()].filter((key) => !/^grc:(signups|fails):/.test(key))).toEqual([])
  })

  it('limits sign-ups per network', async () => {
    const s = memoryStore()
    for (let i = 0; i < 10; i++) await call(s, 'signup', { username: `user${i}`, password: 'secret1' })
    await expect(call(s, 'signup', { username: 'user10', password: 'secret1' })).rejects.toMatchObject({ status: 429 })
    await call(s, 'signup', { username: 'user10', password: 'secret1' }, undefined, '5.6.7.8')
  })
})

describe('findCredentials', () => {
  it('finds the database under the usual names or any prefix', () => {
    expect(findCredentials({ KV_REST_API_URL: 'u', KV_REST_API_TOKEN: 't' })).toEqual({ url: 'u', token: 't' })
    expect(findCredentials({ UPSTASH_REDIS_REST_URL: 'u', UPSTASH_REDIS_REST_TOKEN: 't' })).toEqual({ url: 'u', token: 't' })
    expect(findCredentials({ STORAGE_KV_REST_API_URL: 'u', STORAGE_KV_REST_API_TOKEN: 't' })).toEqual({ url: 'u', token: 't' })
    expect(
      findCredentials({ greek_KV_REST_API_URL: 'u', greek_KV_REST_API_READ_ONLY_TOKEN: 'r', greek_KV_REST_API_TOKEN: 't' }),
    ).toEqual({
      url: 'u',
      token: 't',
    })
  })
  it('needs a URL and token with the same prefix', () => {
    expect(findCredentials({ A_KV_REST_API_URL: 'u', B_KV_REST_API_TOKEN: 't' })).toBeNull()
    expect(findCredentials({ REDIS_URL: 'redis://x' })).toBeNull()
  })
})
