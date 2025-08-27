import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const authToken = process.env.VERCEL_ANALYTICS_TOKEN;
    const projectId = process.env.VERCEL_PROJECT_ID;
    
    if (!authToken || !projectId) {
      return NextResponse.json(
        { error: 'Configuración de Vercel Analytics no encontrada' },
        { status: 500 }
      );
    }

    // Obtener métricas básicas de Vercel Analytics
    const [pageviews, visitors, topPages] = await Promise.all([
      fetchAnalyticsData('pageviews', projectId, authToken),
      fetchAnalyticsData('visitors', projectId, authToken),
      fetchAnalyticsData('top-pages', projectId, authToken)
    ]);

    return NextResponse.json({
      pageviews,
      visitors,
      topPages
    });
  } catch (error) {
    console.error('Error al obtener analíticas:', error);
    return NextResponse.json(
      { error: 'Error al obtener las analíticas' },
      { status: 500 }
    );
  }
}

async function fetchAnalyticsData(
  metric: string,
  projectId: string,
  authToken: string
) {
  const url = `https://api.vercel.com/v9/projects/${projectId}/analytics?metric=${metric}&limit=10`;
  
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Error al obtener ${metric}`);
  }

  return response.json();
}