import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 24,
          background: '#7B68EE',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#7DF9FF',
          borderRadius: 8,
          textShadow: '0 0 5px #7DF9FF',
        }}
      >
        H
      </div>
    ),
    {
      ...size,
    }
  )
}
