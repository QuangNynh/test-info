// constants.js
export const ITEMS_PER_PAGE = 10

export const STATUS_OPTIONS = ['Pending', 'Running', 'Succeeded', 'Failed', 'Error']

export const LIMIT_OPTIONS = [
  { value: 10, label: '10' },
  { value: 50, label: '50' },
  { value: 100, label: '100' },
  { value: 200, label: '200' },
  { value: -1, label: 'all' }
]

export const getColorOfStatus = (status) => {
  const colors = {
    Pending: '#E0E0E0',
    Running: '#2196F3',
    Succeeded: '#4CAF50',
    Failed: '#F44336',
    Error: '#FF9800'
  }
  return colors[status] || '#000000'
}
