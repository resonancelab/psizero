/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { Plus, Edit, Trash2, Eye, Search, Calendar } from 'lucide-react';
import { ListPage } from '@/components/layout/StandardPage';
import { StandardCard, StatCard } from '@/components/ui/StandardCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import ConfirmDialog from '@/components/ConfirmDialog';
import { CreateBlogPostDialog } from '@/components/CreateBlogPostDialog';
import { useAdminBlog, AdminBlogPost } from '@/hooks/useBlog';

export default function BlogManagement() {
  const { posts, categories, loading, deletePost, refetch } = useAdminBlog();
  const [searchTerm, setSearchTerm] = useState('');
  const [deletePostId, setDeletePostId] = useState<string | null>(null);

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.summary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.blog_categories?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeletePost = async () => {
    if (deletePostId) {
      await deletePost(deletePostId);
      setDeletePostId(null);
    }
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <ListPage
      title="Blog Management"
      description="Manage blog posts and categories for your platform"
      actions={
        <CreateBlogPostDialog onSuccess={refetch}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Post
          </Button>
        </CreateBlogPostDialog>
      }
      filters={
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search blog posts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      }
    >
      <Tabs defaultValue="posts" className="space-y-6">
        <TabsList>
          <TabsTrigger value="posts">Blog Posts</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard title="Total Posts" value={posts.length} />
            <StatCard title="Published" value={posts.filter(p => p.is_published).length} />
            <StatCard title="Featured" value={posts.filter(p => p.is_featured).length} />
            <StatCard title="Total Views" value={posts.reduce((sum, p) => sum + 0, 0)} />
          </div>

          <StandardCard title="Blog Posts">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPosts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <div className="text-muted-foreground">
                        {searchTerm ? 'No posts match your search.' : 'No blog posts created yet.'}
                      </div>
                      {!searchTerm && (
                        <CreateBlogPostDialog onSuccess={refetch}>
                          <Button variant="outline" className="mt-2">
                            <Plus className="mr-2 h-4 w-4" />
                            Create Your First Post
                          </Button>
                        </CreateBlogPostDialog>
                      )}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPosts.map((post) => (
                    <TableRow key={post.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{post.title}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {post.blog_categories?.name ? (
                          <Badge variant="secondary">
                            {post.blog_categories.name}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">No category</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {post.is_published ? (
                            <Badge variant="default">Published</Badge>
                          ) : (
                            <Badge variant="secondary">Draft</Badge>
                          )}
                          {post.is_featured && (
                            <Badge variant="outline">Featured</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          0
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {new Date(post.created_at).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <CreateBlogPostDialog post={post as any} onSuccess={refetch}>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </CreateBlogPostDialog>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletePostId(post.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </StandardCard>
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <StandardCard title="Blog Categories">
            <div className="space-y-4">
              {categories.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    No categories created yet.
                  </p>
                  <Button variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    Create First Category
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>Posts</TableHead>
                      <TableHead>Order</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="font-medium">
                          {category.name}
                        </TableCell>
                        <TableCell>/{category.slug}</TableCell>
                        <TableCell>
                          {posts.filter(p => p.category_id === category.id).length}
                        </TableCell>
                        <TableCell>{category.display_order}</TableCell>
                        <TableCell>
                          <Badge variant={category.is_active ? "default" : "secondary"}>
                            {category.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </StandardCard>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={!!deletePostId}
        onOpenChange={() => setDeletePostId(null)}
        title="Delete Blog Post"
        description="Are you sure you want to delete this blog post? This action cannot be undone."
        onConfirm={handleDeletePost}
      />
    </ListPage>
  );
}