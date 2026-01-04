-- =====================================================
-- FIX MISSING PROFILES
-- Creates profiles for any auth.users that don't have one
-- =====================================================

-- Insert missing profiles for existing users
INSERT INTO public.profiles (id, full_name, created_at)
SELECT
  au.id,
  au.raw_user_meta_data->>'full_name',
  au.created_at
FROM auth.users au
LEFT JOIN public.profiles p ON p.id = au.id
WHERE p.id IS NULL;

-- Verify all users now have profiles
SELECT
  COUNT(*) as total_users,
  COUNT(p.id) as users_with_profiles,
  COUNT(*) - COUNT(p.id) as missing_profiles
FROM auth.users au
LEFT JOIN public.profiles p ON p.id = au.id;
