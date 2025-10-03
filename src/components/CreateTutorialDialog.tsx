import { useState } from "react";
import { z } from 'zod';
import { BaseDialog } from "@/components/ui/BaseDialog";
import { DynamicForm, FormFieldConfig } from "@/components/ui/DynamicForm";
import { useAdminTutorials, Tutorial } from "@/hooks/useTutorials";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";

const tutorialSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  description: z.string().optional(),
  excerpt: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  estimated_time: z.number().min(0).optional(),
  category_id: z.string().optional(),
  cover_image_url: z.string().url().optional().or(z.literal('')),
  is_published: z.boolean().default(false),
  is_featured: z.boolean().default(false),
});

type TutorialFormData = z.infer<typeof tutorialSchema>;

interface CreateTutorialDialogProps {
  children?: React.ReactNode;
  tutorial?: Tutorial;
  onSuccess?: () => void;
}

export function CreateTutorialDialog({ children, tutorial, onSuccess }: CreateTutorialDialogProps) {
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<string[]>(tutorial?.tags || []);
  const [newTag, setNewTag] = useState("");
  const [prerequisites, setPrerequisites] = useState<string[]>(tutorial?.prerequisites || []);
  const [newPrerequisite, setNewPrerequisite] = useState("");
  const [learningObjectives, setLearningObjectives] = useState<string[]>(tutorial?.learning_objectives || []);
  const [newObjective, setNewObjective] = useState("");
  const { categories, createTutorial, updateTutorial } = useAdminTutorials();

  const onSubmit = async (data: TutorialFormData) => {
    const tutorialData = {
      ...data,
      tags,
      prerequisites,
      learning_objectives: learningObjectives,
      published_at: data.is_published ? new Date().toISOString() : undefined,
    };

    if (tutorial) {
      await updateTutorial(tutorial.id, tutorialData);
    } else {
      await createTutorial(tutorialData as Omit<Tutorial, 'id' | 'created_at' | 'updated_at' | 'view_count' | 'likes_count'>);
    }

    setOpen(false);
    onSuccess?.();
  };

  const fields: FormFieldConfig<TutorialFormData>[] = [
    { name: 'title', label: 'Title', type: 'text', placeholder: 'Getting Started with API Integration', required: true },
    { name: 'slug', label: 'Slug', type: 'text', placeholder: 'getting-started-api-integration', required: true },
    { name: 'excerpt', label: 'Excerpt', type: 'text', placeholder: 'Short description for tutorial cards...' },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Detailed description of what this tutorial covers...' },
    { name: 'difficulty', label: 'Difficulty', type: 'select', options: [{value: 'beginner', label: 'Beginner'}, {value: 'intermediate', label: 'Intermediate'}, {value: 'advanced', label: 'Advanced'}] },
    { name: 'estimated_time', label: 'Estimated Time (minutes)', type: 'number', placeholder: '15' },
    { name: 'category_id', label: 'Category', type: 'select', options: categories.map(c => ({ value: c.id, label: c.name })) },
    { name: 'cover_image_url', label: 'Cover Image URL', type: 'text', placeholder: 'https://example.com/tutorial-cover.jpg' },
    { name: 'content', label: 'Content (Markdown)', type: 'textarea', placeholder: '# Tutorial Content...' },
    { name: 'is_published', label: 'Published', type: 'switch' },
    { name: 'is_featured', label: 'Featured', type: 'switch' },
  ];

  return (
    <BaseDialog
      open={open}
      onOpenChange={setOpen}
      title={tutorial ? "Edit Tutorial" : "Create New Tutorial"}
      trigger={children || <Button><Plus className="h-4 w-4 mr-2" />Create Tutorial</Button>}
      schema={tutorialSchema}
      defaultValues={{
        title: tutorial?.title || "",
        slug: tutorial?.slug || "",
        description: tutorial?.description || "",
        excerpt: tutorial?.excerpt || "",
        content: tutorial?.content || "",
        difficulty: tutorial?.difficulty || 'beginner',
        estimated_time: tutorial?.estimated_time || 0,
        category_id: tutorial?.category_id || "",
        cover_image_url: tutorial?.cover_image_url || "",
        is_published: tutorial?.is_published || false,
        is_featured: tutorial?.is_featured || false,
      }}
      onSubmit={onSubmit}
      submitText={tutorial ? "Update Tutorial" : "Create Tutorial"}
      size="lg"
    >
      {(form) => (
        <>
          <DynamicForm
            schema={tutorialSchema}
            fields={fields}
            defaultValues={form.getValues()}
            onSubmit={form.handleSubmit(onSubmit)}
            onCancel={() => setOpen(false)}
          >
            {(form) => (
              <>
                {fields.map(field => (
                  <div key={field.name}>
                    {/* This is a bit of a hack, but it works for now */}
                  </div>
                ))}
              </>
            )}
          </DynamicForm>
          <div className="space-y-2">
            <label className="text-sm font-medium">Tags</label>
            <div className="flex space-x-2">
              <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="Add a tag..." onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (newTag.trim() && !tags.includes(newTag.trim())) { setTags([...tags, newTag.trim()]); setNewTag(""); } } }} />
              <Button type="button" onClick={() => { if (newTag.trim() && !tags.includes(newTag.trim())) { setTags([...tags, newTag.trim()]); setNewTag(""); } }} size="sm">Add</Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="flex items-center space-x-1">
                  <span>{tag}</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setTags(tags.filter(t => t !== tag))} />
                </Badge>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Prerequisites (Tutorial Slugs)</label>
            <div className="flex space-x-2">
              <Input value={newPrerequisite} onChange={(e) => setNewPrerequisite(e.target.value)} placeholder="basic-setup-tutorial" onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (newPrerequisite.trim() && !prerequisites.includes(newPrerequisite.trim())) { setPrerequisites([...prerequisites, newPrerequisite.trim()]); setNewPrerequisite(""); } } }} />
              <Button type="button" onClick={() => { if (newPrerequisite.trim() && !prerequisites.includes(newPrerequisite.trim())) { setPrerequisites([...prerequisites, newPrerequisite.trim()]); setNewPrerequisite(""); } }} size="sm">Add</Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {prerequisites.map((prereq) => (
                <Badge key={prereq} variant="outline" className="flex items-center space-x-1">
                  <span>{prereq}</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setPrerequisites(prerequisites.filter(p => p !== prereq))} />
                </Badge>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Learning Objectives</label>
            <div className="flex space-x-2">
              <Input value={newObjective} onChange={(e) => setNewObjective(e.target.value)} placeholder="Learn how to authenticate API requests" onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (newObjective.trim() && !learningObjectives.includes(newObjective.trim())) { setLearningObjectives([...learningObjectives, newObjective.trim()]); setNewObjective(""); } } }} />
              <Button type="button" onClick={() => { if (newObjective.trim() && !learningObjectives.includes(newObjective.trim())) { setLearningObjectives([...learningObjectives, newObjective.trim()]); setNewObjective(""); } }} size="sm">Add</Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {learningObjectives.map((objective) => (
                <Badge key={objective} variant="outline" className="flex items-center space-x-1">
                  <span>{objective}</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setLearningObjectives(learningObjectives.filter(o => o !== objective))} />
                </Badge>
              ))}
            </div>
          </div>
        </>
      )}
    </BaseDialog>
  );
}