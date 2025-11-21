import { regionBoundaryRequest } from 'services/request'

export async function getCountries() {
  const res = await regionBoundaryRequest({
    url: '/countries',
    method: 'get'
  })

  return res.map((item) => ({
    code: item.gid_0,
    name: item.country
  }))
}

export async function getAdm1(gid_0) {
  const res = await regionBoundaryRequest({
    url: `/adm_1?gid_0=${gid_0}`,
    method: 'get'
  })

  return res.map((item) => ({
    code: item.gid_1,
    name: item.name_1
  }))
}

export async function getAdm2(gid_0, gid_1) {
  const res = await regionBoundaryRequest({
    url: `/adm_2?gid_0=${gid_0}&gid_1=${gid_1}`,
    method: 'get'
  })

  return res.map((item) => ({
    code: item.gid_2,
    name: item.name_2
  }))
}

export async function getAdm3(gid_0, gid_1, gid_2) {
  const res = await regionBoundaryRequest({
    url: `/adm_3?gid_0=${gid_0}&gid_1=${gid_1}&gid_2=${gid_2}`,
    method: 'get'
  })

  return res.map((item) => ({
    code: item.gid_3,
    name: item.name_3
  }))
}

export async function getAdm1Geojson(code) {
  return regionBoundaryRequest({
    url: `/adm_1/${code}`,
    method: 'get'
  })
}

export async function getAdm2Geojson(code) {
  return regionBoundaryRequest({
    url: `/adm_2/${code}`,
    method: 'get'
  })
}

export async function getAdm3Geojson(code) {
  return regionBoundaryRequest({
    url: `/adm_3/${code}`,
    method: 'get'
  })
}

export function getStateDetail(stateCode) {
  return regionBoundaryRequest({
    url: `/state_detail/${stateCode}`,
    method: 'get'
  })
}

export function getDistricts(stateCode) {
  return regionBoundaryRequest({
    url: `/district/${stateCode}`,
    method: 'get'
  })
}

export function getSubDistricts(districtCode) {
  return regionBoundaryRequest({
    url: `/sub_district/${districtCode}`,
    method: 'get'
  })
}
