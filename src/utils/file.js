export const bytesToGB = (bytes) => {
  if (typeof bytes === 'string') bytes = parseInt(bytes)
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  const fileSize = bytes / Math.pow(1024, i)
  return `${fileSize.toFixed(2)} ${sizes[i]}`
}
