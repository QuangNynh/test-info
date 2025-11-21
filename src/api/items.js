import { backendRequest } from 'services/request'

export function getItems(params) {
  let body = {}
  if (params.collection) {
    body['collections'] = [params.collection]
  }
  if (params.limit) {
    body['limit'] = params.limit
  }
  if (params.search) {
    body['filter-lang'] = 'cql2-json'

    body['filter'] = {
      op: 'ilike',
      args: [
        {
          property: 'id'
        },
        `%${params.search}%`
      ]
    }
  }
  if (params.token) {
    body['token'] = params.token
  }

  return backendRequest({
    url: `/search`,
    method: 'post',
    data: body
  })
}

export function deleteItem(collection_id, item_id) {
  return backendRequest({
    url: `/admin/collections/${collection_id}/items/${item_id}`,
    method: 'delete'
  })
}

export function getItem(collection_id, item_id) {
  return backendRequest({
    url: `/collections/${collection_id}/items/${item_id}`,
    method: 'get'
  })
}
