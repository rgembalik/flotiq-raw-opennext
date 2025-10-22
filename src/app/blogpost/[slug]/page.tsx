import { flotiqApiClient } from '@/flotiq-api-client';
import { LivePreviewBox } from '@flotiq/nextjs-live-preview/server';
import { draftMode } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function PostPage({
  params,
}: {
  readonly params: Promise<{ readonly slug: string }>;
}) {
  const { slug } = await params;
  const { isEnabled } = await draftMode();

  /**
   * Get one blogposts with matching slug
   */
  const content = await flotiqApiClient.content.blogpost.list({
    limit: 1,
    hydrate: 1,
    filters: { slug: { type: 'equals', filter: slug } },
  });

  /**
   * If no blogpost was found, return 404
   */
  if (!content?.data?.[0]) {
    return notFound();
  }

  /**
   * Otherwise, show blogpost content for the first matching blogpost
   */
  const blogpost = content.data[0];
  return (
    <div className='max-w-sm mx-auto system-font space-y-2'>
      <Link href={`/`}>← Back to home</Link>
      <LivePreviewBox
        objectId={blogpost.id}
        ctdName="blogpost"
        fieldName="title"
      >
        <h1 className='text-2xl'>{blogpost.title}</h1>
      </LivePreviewBox>
      {isEnabled ? (
        <p>You are browsing in Draft Mode</p>
      ) : (
        <p>You are browsing only Published content</p>
      )}
      <div>
        {blogpost.headerImage?.length ? (
          <LivePreviewBox
            objectId={blogpost.id}
            ctdName="blogpost"
            fieldName="headerImage"
          >
            <Image
              alt={blogpost.headerImage[0].alt || ''}
              src={flotiqApiClient.helpers.getMediaUrl(blogpost.headerImage[0])}
              layout='fit'
              width={300}
              height={200}
            />
          </LivePreviewBox>
        ) : null}
        <LivePreviewBox
          objectId={blogpost.id}
          ctdName="blogpost"
          fieldName="excerpt"
        >
          <p>{blogpost.excerpt}</p>
        </LivePreviewBox>
      </div>
      <div>
        <LivePreviewBox
          objectId={blogpost.id}
          ctdName="blogpost"
          fieldName="content"
        >
          <pre>
            <code>{JSON.stringify(blogpost.content, null, 2)}</code>
          </pre>
        </LivePreviewBox>
      </div>
    </div>
  );
}
