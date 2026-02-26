export default function SwaggerPage() {
  const baseUrl = import.meta.env.VITE_PROXY_TARGET || import.meta.env.VITE_API_BASE_URL || ''
  const swaggerUrl = `${baseUrl}/api`

  return (
    <div style={{ height: 'calc(100vh - 200px)' }}>
      <iframe
        src={swaggerUrl}
        style={{ width: '100%', height: '100%', border: 'none' }}
        title="系统接口"
      />
    </div>
  )
}
