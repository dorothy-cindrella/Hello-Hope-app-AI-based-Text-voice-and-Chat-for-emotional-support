import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

/* ---------- OPTIONS ---------- */

const ageRanges = [
  { value: '13-17', label: '13-17 years' },
  { value: '18-24', label: '18-24 years' },
  { value: '25-34', label: '25-34 years' },
  { value: '35-44', label: '35-44 years' },
  { value: '45+', label: '45+ years' },
];

const genders = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
];

const studyYears = [
  { value: '1st-year', label: '1st Year' },
  { value: '2nd-year', label: '2nd Year' },
  { value: '3rd-year', label: '3rd Year' },
  { value: '4th-year', label: '4th Year' },
  { value: 'postgraduate', label: 'Postgraduate' },
  { value: 'not-studying', label: 'Not currently studying' },
];

/* ---------- COMPONENT ---------- */

const ProfileSetup = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [nickname, setNickname] = useState('');
  const [ageRange, setAgeRange] = useState('');
  const [gender, setGender] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

  const { saveProfile, user, hasCompletedProfile, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  /* ✅ REDIRECT OLD USERS */
  useEffect(() => {
    if (!authLoading && hasCompletedProfile) {
      navigate('/', { replace: true });
    }
  }, [authLoading, hasCompletedProfile, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);

    try {
      await saveProfile({
        nickname: nickname.trim(),
        ageRange,
        gender,
        yearOfStudy,
        concerns: selectedConcerns,
        goals: selectedGoals,
      });

      // ✅ FIX: support both user.id and user.user_id safely
      const userId = (user as any).id ?? (user as any).user_id;

      const response = await fetch('http://hello-hope-backend.onrender.com/profile/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          nickname: nickname.trim(),
          ageRange,
          gender,
          yearOfStudy,
          concerns: selectedConcerns,
          goals: selectedGoals,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error('Backend failed');
      }

      toast({
        title: 'Profile saved!',
        description: 'Welcome to Hello Hope 💙',
      });

      navigate('/');
    } catch (error) {
      console.error("Profile save error:", error);

      toast({
        title: 'Error',
        description: 'Failed to save profile',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen gradient-calm flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <User className="mx-auto mb-2" />
          <CardTitle>Complete Your Profile</CardTitle>
          <CardDescription>Tell us about yourself</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Nickname"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
            />

            <Select value={ageRange} onValueChange={setAgeRange}>
              <SelectTrigger>
                <SelectValue placeholder="Age Range" />
              </SelectTrigger>
              <SelectContent>
                {ageRanges.map(a => (
                  <SelectItem key={a.value} value={a.value}>
                    {a.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={gender} onValueChange={setGender}>
              <SelectTrigger>
                <SelectValue placeholder="Gender" />
              </SelectTrigger>
              <SelectContent>
                {genders.map(g => (
                  <SelectItem key={g.value} value={g.value}>
                    {g.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={yearOfStudy} onValueChange={setYearOfStudy}>
              <SelectTrigger>
                <SelectValue placeholder="Year of Study" />
              </SelectTrigger>
              <SelectContent>
                {studyYears.map(y => (
                  <SelectItem key={y.value} value={y.value}>
                    {y.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : 'Complete Setup'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileSetup;