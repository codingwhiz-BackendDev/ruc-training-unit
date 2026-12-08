export function pathWithMessage(path: string, message: { notice: string } | { error: string }) {
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}${new URLSearchParams(message).toString()}`
}
