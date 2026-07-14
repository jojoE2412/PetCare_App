-- Create helper for automatic updated_at timestamps
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create tables if not exists
CREATE TABLE IF NOT EXISTS public.pets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT,
    breed TEXT,
    age INT,
    gender TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Recreate trigger (drop first to prevent duplicate trigger errors on rerun)
DROP TRIGGER IF EXISTS update_pets_modtime ON public.pets;
CREATE TRIGGER update_pets_modtime 
BEFORE UPDATE ON public.pets 
FOR EACH ROW EXECUTE FUNCTION update_modified_column();

CREATE TABLE IF NOT EXISTS public.care_schedules (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
    activity TEXT NOT NULL,
    date_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

DROP TRIGGER IF EXISTS update_care_schedules_modtime ON public.care_schedules;
CREATE TRIGGER update_care_schedules_modtime 
BEFORE UPDATE ON public.care_schedules 
FOR EACH ROW EXECUTE FUNCTION update_modified_column();

CREATE TABLE IF NOT EXISTS public.notes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

DROP TRIGGER IF EXISTS update_notes_modtime ON public.notes;
CREATE TRIGGER update_notes_modtime 
BEFORE UPDATE ON public.notes 
FOR EACH ROW EXECUTE FUNCTION update_modified_column();

-- Enable RLS
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- Recreate policies for public tables
DROP POLICY IF EXISTS "Users can manage their own pets" ON public.pets;
CREATE POLICY "Users can manage their own pets" ON public.pets
    FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own schedules" ON public.care_schedules;
CREATE POLICY "Users can manage their own schedules" ON public.care_schedules
    FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own notes" ON public.notes;
CREATE POLICY "Users can manage their own notes" ON public.notes
    FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Setup Storage bucket 'pet-images'
INSERT INTO storage.buckets (id, name, public)
VALUES ('pet-images', 'pet-images', true)
ON CONFLICT (id) DO NOTHING;

-- Recreate policies for storage objects
DROP POLICY IF EXISTS "Public Read Access for pet-images" ON storage.objects;
CREATE POLICY "Public Read Access for pet-images" ON storage.objects
    FOR SELECT USING (bucket_id = 'pet-images');

DROP POLICY IF EXISTS "Authenticated Insert Access for pet-images" ON storage.objects;
CREATE POLICY "Authenticated Insert Access for pet-images" ON storage.objects
    FOR INSERT TO authenticated WITH CHECK (bucket_id = 'pet-images' AND auth.uid() = owner);

DROP POLICY IF EXISTS "Owner-only Update/Delete Access for pet-images" ON storage.objects;
CREATE POLICY "Owner-only Update/Delete Access for pet-images" ON storage.objects
    FOR ALL TO authenticated USING (bucket_id = 'pet-images' AND auth.uid() = owner);
