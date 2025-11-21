import config from 'config'

const cachedTileServers = {}

export class WftileService {
  constructor(servers = []) {
    if (!servers.length || servers.length == 0) {
      this._servers = config.tileServerUrl
    } else {
      this._servers = servers
    }
  }

  async getFastestServer(url) {
    if (this._servers.length == 1) {
      return this._servers[0]
    }
    if (cachedTileServers[url]) {
      return cachedTileServers[url]
    }
    const fetchRequests = this._servers.map((server) => fetch(`${server}/wftile/ping?url=${url}`, { method: 'GET' }))
    const fastestResponse = await Promise.any(fetchRequests)
    const fastest = this._servers.find((server) => fastestResponse.url.startsWith(server))
    if (fastest) {
      cachedTileServers[url] = fastest
    }
    return fastest
  }

  async getTileUrl(item) {
    const item_json = { ...item }
    const previewUrl = Object.values(item.assets).find((a) => a.roles.includes('tiles'))?.href
    const previewInfo = await fetch(previewUrl).then((res) => res.json())
    const neededAssets = {}
    for (const key of Object.keys(previewInfo.assets)) {
      neededAssets[key] = item.assets[key]
    }
    if (neededAssets.length == 0) {
      throw new Error('No assets found for item')
    }
    item_json.assets = neededAssets
    const firstUrl = new URL(Object.values(item_json.assets)[0].href)
    const server = await this.getFastestServer(firstUrl.origin)
    const tileItem = await fetch(`${server}/wftile/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        item: {
          body: item_json,
          item_metadata: previewInfo
        }
      })
    })

    const item_id = (await tileItem.json()).id

    const endpoint = `${server}/wftile/tiles/WebMercatorQuad/{z}/{x}/{y}?item_id=${item_id}`
    return endpoint
  }
}

export default new WftileService()
