import { ImageResponse } from '@vercel/og'
import { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const title = searchParams.get('title')

    // Matches the palette in type.css.
    const paper = '#0e1011'
    const ink = '#e3e6e5'
    const red = '#ff412b'

    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '44px 60px 48px',
            backgroundColor: paper,
            color: ink,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '28px',
              borderBottom: `12px solid ${ink}`,
              fontSize: '32px',
            }}
          >
            {title ? 'aron jones' : 'defrex.com'}
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: red,
              }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '76px',
              fontWeight: 'bold',
              letterSpacing: '-0.04em',
              lineHeight: 1,
            }}
          >
            {(title ?? 'Aron Jones').toLowerCase()}
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 400,
      },
    )
  } catch (e) {
    console.error(e)
    return new Response('Failed to generate OG image', { status: 500 })
  }
}
