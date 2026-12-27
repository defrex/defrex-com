import { Markdown } from '@/components/markdown-renderer'
import { TypeArticle } from '@/components/type/type-article'
import { postDetails } from '@/lib/post-details'
import { postList } from '@/lib/post-list'
import { generateDefaultMetadata } from '@/lib/utils/metadata'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

type PostDetailsPageProps = {
  params: Promise<{ slug: string }>
}

export default async function PostDetailsPage({ params }: PostDetailsPageProps) {
  const { slug } = await params
  const post = postDetails(slug)

  if (!post) {
    notFound()
  }

  return (
    <TypeArticle title={post.title} date={post.date}>
      <Markdown content={post.content} />
    </TypeArticle>
  )
}

export async function generateMetadata({ params }: PostDetailsPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = postDetails(slug)

  if (!post) {
    return generateDefaultMetadata({
      title: 'Post not found - Aron Jones',
    })
  }

  // Get first paragraph for description (without any markdown components)
  const firstParagraph =
    post.content
      .split('\n\n')
      .find(
        (paragraph) =>
          paragraph.trim() !== '' && !paragraph.startsWith('#') && !paragraph.startsWith('```'),
      ) || ''
  
  const description = firstParagraph.slice(0, 160)

  return generateDefaultMetadata({
    title: `${post.title} - Aron Jones`,
    description,
    ogTitle: post.title,
    ogDescription: description,
    ogType: 'article',
    ogPath: `/posts/${post.slug}`,
    openGraph: {
      publishedTime: post.date.toISOString(),
      authors: ['Aron Jones'],
    }
  })
}

export async function generateStaticParams() {
  const posts = postList()
  return posts.map((post) => ({
    slug: post.slug,
  }))
}
