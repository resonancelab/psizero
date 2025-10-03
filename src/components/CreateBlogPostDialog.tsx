import { useState, useMemo } from 'react';
import { z } from 'zod';
import { BaseDialog } from '@/components/ui/BaseDialog';
import { useAdminBlog, BlogPost, CreateBlogPostRequest } from '@/hooks/useBlog';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';

const blogPostSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  excerpt: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
  category_id: z.string().optional(),
  cover_image_url: z.string().url().optional().or(z.literal('')),
  is_published: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  published_at: z.string().optional(),
});

type BlogPostFormData = z.infer<typeof blogPostSchema>;

interface CreateBlogPostDialogProps {
  children: React.ReactNode;
  post?: BlogPost;
  onSuccess?: () => void;
}

export function CreateBlogPostDialog({ children, post, onSuccess }: CreateBlogPostDialogProps) {
  console.log('[CreateBlogPostDialog] Rendering', { post, onSuccess });
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<string[]>(post?.tags || []);
  const [newTag, setNewTag] = useState('');
  const { createPost, updatePost, categories } = useAdminBlog();
  const { user } = useAuth();

  const onSubmit = async (data: BlogPostFormData) => {
    const postData: CreateBlogPostRequest = {
      title: data.title,
      content: data.content,
      summary: data.excerpt,
      tags,
      category_id: data.category_id,
      is_featured: data.is_featured,
      is_published: data.is_published,
      cover_image_url: data.cover_image_url,
    };

    if (post) {
      await updatePost(post.id, postData);
    } else {
      await createPost(postData);
    }

    setOpen(false);
    onSuccess?.();
  };

  return (
    <BaseDialog
      open={open}
      onOpenChange={setOpen}
      title={post ? 'Edit Blog Post' : 'Create New Blog Post'}
      trigger={children}
      schema={blogPostSchema}
      defaultValues={useMemo(() => ({
        title: post?.title || '',
        slug: post?.slug || '',
        excerpt: post?.excerpt || '',
        content: post?.content || '',
        category_id: post?.category_id || '',
        cover_image_url: post?.cover_image_url || '',
        is_published: post?.is_published || false,
        is_featured: post?.is_featured || false,
        published_at: post?.published_at || '',
      }), [post])}
      onSubmit={onSubmit}
      submitText={post ? 'Update Blog Post' : 'Create Blog Post'}
      size="lg"
    >
      {(form) => (
        <>
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              {...form.register("title")}
              placeholder="Enter blog post title"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              {...form.register("slug")}
              placeholder="url-friendly-slug"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="excerpt">Excerpt</Label>
            <Textarea
              id="excerpt"
              {...form.register("excerpt")}
              placeholder="Brief description of the blog post"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              {...form.register("content")}
              placeholder="Write your blog post content here (HTML supported)"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category_id">Category</Label>
            <Select onValueChange={(value) => form.setValue("category_id", value)} defaultValue={form.getValues("category_id")}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No Category</SelectItem>
                {categories.map(c => ({ value: c.id, label: c.name })).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add a tag"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newTag.trim() && !tags.includes(newTag.trim())) {
                      setTags([...tags, newTag.trim()]);
                      setNewTag('');
                    }
                  }
                }}
              />
              <Button type="button" onClick={() => {
                if (newTag.trim() && !tags.includes(newTag.trim())) {
                  setTags([...tags, newTag.trim()]);
                  setNewTag('');
                }
              }} variant="outline" size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                    {tag}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 hover:bg-transparent"
                      onClick={() => setTags(tags.filter(t => t !== tag))}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="cover_image_url">Cover Image URL</Label>
            <Input
              id="cover_image_url"
              {...form.register("cover_image_url")}
              placeholder="https://example.com/image.jpg"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Switch id="is_featured" {...form.register("is_featured")} />
            <Label htmlFor="is_featured">Featured Post</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch id="is_published" {...form.register("is_published")} />
            <Label htmlFor="is_published">Published</Label>
          </div>
        </>
      )}
    </BaseDialog>
  );
}