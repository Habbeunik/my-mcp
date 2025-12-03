import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../shared/components/ui/button';
import { Card, CardContent } from '../../../shared/components/ui/card';
import {
  Sparkles,
  FileText,
  Bot,
  ArrowRight,
  CheckCircle2,
  Folder,
} from 'lucide-react';
import { cn } from '../../../shared/utils/cn';
import { useCollections } from '../../collections/hooks/useCollections';

const DEFAULT_COLLECTIONS = [
  { name: 'Work', icon: '💼' },
  { name: 'Personal', icon: '🏠' },
  { name: 'Research', icon: '🔬' },
];

export function WelcomePage() {
  const navigate = useNavigate();
  const { createCollection } = useCollections();
  const [step, setStep] = useState(0);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([
    'Work',
    'Personal',
    'Research',
  ]);

  const handleToggleCollection = (name: string) => {
    setSelectedCollections((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const handleFinish = async () => {
    setIsCreating(true);
    try {
      // Create selected default collections
      for (const collection of DEFAULT_COLLECTIONS) {
        if (selectedCollections.includes(collection.name)) {
          await createCollection(collection);
        }
      }
      navigate('/');
    } catch (error) {
      console.error('Failed to create collections:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const steps = [
    {
      title: 'Welcome to MCP Resource Manager',
      description:
        'Turn your documents and knowledge into resources that AI assistants like Claude can access.',
      content: (
        <div className="grid grid-cols-3 gap-4 mt-8">
          {[
            {
              icon: FileText,
              title: 'Add Resources',
              description: 'Upload files, write notes, or import from URLs',
            },
            {
              icon: Folder,
              title: 'Organize',
              description: 'Keep resources organized in collections',
            },
            {
              icon: Bot,
              title: 'Connect AI',
              description: 'Claude and other AI assistants can access your resources',
            },
          ].map((feature, i) => (
            <Card key={i} className="text-center p-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      ),
    },
    {
      title: 'Create Your First Collections',
      description:
        'Collections help you organize your resources. We suggest starting with these:',
      content: (
        <div className="grid grid-cols-3 gap-4 mt-8">
          {DEFAULT_COLLECTIONS.map((collection) => {
            const isSelected = selectedCollections.includes(collection.name);
            return (
              <button
                key={collection.name}
                onClick={() => handleToggleCollection(collection.name)}
                className={cn(
                  'relative flex flex-col items-center p-6 rounded-xl border-2 transition-all',
                  isSelected
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                )}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                )}
                <span className="text-4xl mb-3">{collection.icon}</span>
                <span className="font-medium">{collection.name}</span>
              </button>
            );
          })}
        </div>
      ),
    },
  ];

  const currentStep = steps[step];

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      {/* Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-indigo-500/10" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />

      <div className="relative w-full max-w-3xl">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">MCP Resource Manager</h1>
        </div>

        {/* Content Card */}
        <Card className="p-8">
          <CardContent className="p-0">
            {/* Step indicator */}
            <div className="flex justify-center gap-2 mb-8">
              {steps.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    'w-2 h-2 rounded-full transition-all',
                    i === step ? 'w-8 bg-primary' : 'bg-muted'
                  )}
                />
              ))}
            </div>

            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">{currentStep.title}</h2>
              <p className="text-muted-foreground">{currentStep.description}</p>
            </div>

            {currentStep.content}

            {/* Actions */}
            <div className="flex justify-center gap-4 mt-8">
              {step > 0 && (
                <Button variant="outline" onClick={() => setStep(step - 1)}>
                  Back
                </Button>
              )}
              {step < steps.length - 1 ? (
                <Button onClick={() => setStep(step + 1)} variant="gradient">
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleFinish}
                  disabled={isCreating || selectedCollections.length === 0}
                  variant="gradient"
                >
                  {isCreating ? 'Setting up...' : 'Get Started'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          You can always change these settings later
        </p>
      </div>
    </div>
  );
}

