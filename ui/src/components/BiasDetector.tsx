import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Shield, AlertTriangle, CheckCircle, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// FIX 1: The interface now exactly matches the JSON object from your backend API.
interface BiasAnalysis {
  severity: 'low' | 'medium' | 'high';
  overallAssessment: string;
  issues?: {
    sentence: string;
    bias: string;
    issue: string;
    solution: string;
  }[];
}

const BiasDetector = () => {
  const [inputText, setInputText] = useState('');
  const [analysis, setAnalysis] = useState<BiasAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const analyzeText = async () => {
    if (!inputText.trim()) {
      toast({
        title: "Error",
        description: "Please enter some text to analyze.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalysis(null); // Clear previous results

    try {
     const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
const response = await fetch(`${apiBase}/analyze-text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: inputText }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze text');
      }

      // FIX 2: Correctly handle the API response.
      // The backend sends the JSON object directly. We assign it directly to `data`.
      const data: BiasAnalysis = await response.json();
      
      setAnalysis(data);
      
      toast({
        title: "Analysis Complete",
        description: "Text has been analyzed for potential bias.",
      });

    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: (error as Error).message || "An unknown error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getSeverityColor = (severity: string): 'success' | 'warning' | 'destructive' | 'secondary' => {
    switch (severity) {
      case 'low': return 'success';
      case 'medium': return 'warning';
      case 'high': return 'destructive';
      default: return 'secondary';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'low': return <CheckCircle className="h-4 w-4" />;
      case 'medium': return <AlertTriangle className="h-4 w-4" />;
      case 'high': return <AlertTriangle className="h-4 w-4" />;
      default: return <Eye className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-green-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-16 animate-slide-up">
          <div className="flex items-center justify-center mb-6">
            <div className="animate-float">
              <Shield className="h-16 w-16 text-primary drop-shadow-lg" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 bg-clip-text text-transparent animate-gradient-shift ml-4">
              Ethical AI Detector
            </h1>
          </div>
          <p className="text-xl text-gray-700 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed font-medium">
            Analyze your text content for potential bias and get actionable recommendations
            to make your communication more inclusive and fair.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-8">
          {/* Text Input */}
          <div className="animate-slide-up hover-lift">
            <Card className="shadow-2xl border-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
              <CardHeader className="bg-gradient-to-r from-blue-600/10 to-green-600/10 border-b">
                <CardTitle className="text-2xl text-gray-900 dark:text-white">Text Analysis</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Paste the text you want to analyze for potential bias below.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <Textarea
                  placeholder="Enter or paste your text here... ✨"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="min-h-[220px] text-base border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 dark:focus:border-blue-400 resize-none transition-smooth"
                />
                <Button
                  onClick={analyzeText}
                  disabled={isAnalyzing}
                  className="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-semibold py-6 text-lg rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                  size="lg"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      <span className="font-bold">Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Eye className="mr-2 h-5 w-5" />
                      <span className="font-bold">Analyze for Bias</span>
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
          {/* Results */}
          {analysis && (
            <section className="animate-fade-in">
              <div className="bg-gradient-to-br from-white to-gray-50 dark:from-slate-900 dark:to-slate-800 border-2 border-gray-200 dark:border-slate-700 rounded-2xl shadow-2xl p-8 max-w-3xl mx-auto mb-8 text-left hover-lift">
                <header className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-6 border-b-2 border-gray-200 dark:border-slate-700">
                  <div className="mb-4 md:mb-0">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Analysis Results</h2>
                  </div>
                  {/* FIX 3: Removed hardcoded background/text color to allow the variant to work correctly. */}
                  <Badge variant={getSeverityColor(analysis.severity)} className="flex items-center text-base px-4 py-2 w-fit animate-pulse-gentle">
                    {getSeverityIcon(analysis.severity)}
                    <span className="ml-2 capitalize font-semibold">{analysis.severity} Risk</span>
                  </Badge>
                </header>
                <div className="mb-8 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-lg text-gray-900 dark:text-white">Severity Level:</span>
                    {/* FIX 3 (cont.): Removed hardcoded styling here too. */}
                    <Badge variant={getSeverityColor(analysis.severity)} className="capitalize text-base px-3 py-1">{analysis.severity}</Badge>
                  </div>
                  <div className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-slate-800 dark:to-slate-900 rounded-xl p-4 border border-blue-200 dark:border-slate-700">
                    <span className="font-bold text-lg text-gray-900 dark:text-white block mb-3">Overall Assessment:</span>
                    <p className="text-gray-700 dark:text-gray-300 text-base leading-relaxed">
                      {analysis.overallAssessment && analysis.overallAssessment.trim() !== ''
                        ? analysis.overallAssessment
                        : <span className="text-gray-500 dark:text-gray-400 italic">No assessment available.</span>
                      }
                    </p>
                  </div>
                </div>
                {Array.isArray(analysis.issues) && analysis.issues.length > 0 ? (
                  <div className="space-y-6 mt-8">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 mr-3 font-bold">
                        ⚠
                      </span>
                      Identified Issues
                    </h3>
                    {analysis.issues.map((issue, idx) => (
                      <article key={idx} className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 rounded-xl p-6 border-2 border-red-200 dark:border-red-800 hover:shadow-lg transition-shadow">
                        <div className="mb-4 flex items-center">
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 font-bold text-sm mr-3">
                            {idx + 1}
                          </span>
                          <h4 className="font-bold text-red-700 dark:text-red-400 text-lg">Bias Issue Found</h4>
                        </div>
                        <div className="mb-4 bg-white dark:bg-slate-900 rounded-lg p-3 border-l-4 border-red-500">
                          <div className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">Original Text:</div>
                          <div className="text-gray-900 dark:text-white font-medium italic">"{issue.sentence}"</div>
                        </div>
                        <div className="space-y-3 mb-4">
                          <div className="flex items-start gap-3">
                            <span className="text-red-600 dark:text-red-400 font-bold mt-1">📌</span>
                            <div className="flex-1">
                              <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Issue:</div>
                              <p className="text-gray-800 dark:text-gray-200">{issue.issue}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <span className="text-orange-600 dark:text-orange-400 font-bold mt-1">🏷️</span>
                            <div className="flex-1">
                              <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Bias Type:</div>
                              <Badge className="bg-orange-200 dark:bg-orange-900 text-orange-800 dark:text-orange-200">{issue.bias}</Badge>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <span className="text-green-600 dark:text-green-400 font-bold mt-1">✨</span>
                            <div className="flex-1">
                              <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Suggested Solution:</div>
                              <p className="text-gray-800 dark:text-gray-200">{issue.solution}</p>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-xl p-6 border-2 border-green-200 dark:border-green-800 mt-8">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                      <p className="text-green-800 dark:text-green-200 font-semibold">✓ No bias issues detected. Your text looks good!</p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default BiasDetector;
