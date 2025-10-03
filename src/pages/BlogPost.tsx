import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Tag, Eye } from 'lucide-react';
import { StandardPage } from '@/components/layout/StandardPage';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { useBlog, type BlogPost } from '@/hooks/useBlog';

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const { getPostBySlug } = useBlog();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) {
        setError('No post slug provided');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const postData = await getPostBySlug(slug);
        
        if (!postData) {
          setError('Post not found');
        } else {
          setPost(postData);
        }
      } catch (err) {
        console.error('Error loading blog post:', err);
        setError('Failed to load blog post');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug, getPostBySlug]);

  if (loading) {
    return (
      <StandardPage title="Loading Post...">
        <LoadingSkeleton />
      </StandardPage>
    );
  }

  if (error || !post) {
    return (
      <StandardPage
        title={error === 'Post not found' ? 'Post Not Found' : 'Error Loading Post'}
        description={
          error === 'Post not found' 
            ? 'The blog post you\'re looking for doesn\'t exist or has been removed.'
            : 'There was an error loading the blog post. Please try again later.'
        }
      >
        <Link to="/blog">
          <Button>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Blog
          </Button>
        </Link>
      </StandardPage>
    );
  }

  return (
    <StandardPage
      title={post.title}
      description={post.excerpt}
      breadcrumbs={[
        { label: 'Blog', href: '/blog' },
        { label: post.title, current: true },
      ]}
    >
      {post.cover_image_url && (
        <div className="aspect-video mb-8 rounded-lg overflow-hidden bg-gradient-to-br from-api-primary/10 to-api-secondary/10">
          <img 
            src={post.cover_image_url} 
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          {new Date(post.published_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </div>
        
        {post.view_count > 0 && (
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            {post.view_count} views
          </div>
        )}

        {post.category_name && (
          <Badge variant="secondary" className={post.category_color}>
            {post.category_name}
          </Badge>
        )}
      </div>

      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          {post.tags.map((tag, index) => (
            <Badge key={index} variant="outline" className="text-sm">
              <Tag className="h-3 w-3 mr-1" />
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <article className="prose prose-lg max-w-none">
        {post.content ? (
          <div 
            dangerouslySetInnerHTML={{ __html: post.content }}
            className="prose prose-lg prose-slate max-w-none
                      prose-headings:text-foreground 
                      prose-p:text-muted-foreground 
                      prose-strong:text-foreground
                      prose-code:text-api-primary prose-code:bg-muted prose-code:px-1 prose-code:rounded
                      prose-pre:bg-muted prose-pre:border
                      prose-blockquote:border-l-api-primary prose-blockquote:text-muted-foreground
                      prose-a:text-api-primary prose-a:no-underline hover:prose-a:underline"
          />
        ) : (
          <p className="text-muted-foreground text-center py-8">
            This post doesn't have any content yet.
          </p>
        )}
      </article>

      <div className="mt-12 pt-8 border-t">
        <Link to="/blog">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to All Posts
          </Button>
        </Link>
      </div>
    </StandardPage>
  );
}