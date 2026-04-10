import { useState } from 'react';
import { Mail, AlertCircle, CheckCircle, Loader2, Send } from 'lucide-react';

interface ClassificationResult {
  prediction: string;
}

export default function EmailClassifier() {
  const [emailText, setEmailText] = useState('');
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleClassify = async () => {
    if (!emailText.trim()) {
      setError('Please enter some email text');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: emailText }),
      });

      if (!response.ok) {
        throw new Error('Failed to classify email');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setEmailText('');
    setResult(null);
    setError('');
  };

  const loadExample = (isSpam: boolean) => {
    const spamExample =
      "CONGRATULATIONS!!! You have WON a $1000 Walmart gift card! Click here NOW to claim your prize before it expires! This is a LIMITED TIME OFFER!!!";
    const hamExample =
      "Hi, I wanted to follow up on our meeting yesterday. Could you please send me the project timeline we discussed? Let me know if you need any additional information. Thanks!";

    setEmailText(isSpam ? spamExample : hamExample);
    setResult(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Email Spam Classifier
          </h1>
          <p className="text-slate-600 text-lg">
            Detect spam emails using machine learning
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <div className="mb-6">
            <label
              htmlFor="email-text"
              className="block text-sm font-semibold text-slate-700 mb-3"
            >
              Enter Email Content
            </label>
            <textarea
              id="email-text"
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
              placeholder="Paste or type the email content here..."
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none text-slate-900 placeholder-slate-400"
              rows={8}
            />
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={() => loadExample(true)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              Load Spam Example
            </button>
            <button
              onClick={() => loadExample(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              Load Legitimate Example
            </button>
            <button
              onClick={handleClear}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors ml-auto"
            >
              Clear
            </button>
          </div>

          <button
            onClick={handleClassify}
            disabled={loading || !emailText.trim()}
            className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Classify Email
              </>
            )}
          </button>

          {error && (
            <div className="mt-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900 mb-1">Error</h3>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            </div>
          )}

          {result && (
            <div className="mt-6 p-6 rounded-xl border-2 bg-slate-50 border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                {result.prediction === 'Spam' ? (
                  <AlertCircle className="w-8 h-8 text-red-600" />
                ) : (
                  <CheckCircle className="w-8 h-8 text-green-600" />
                )}
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {result.prediction === 'Spam'
                      ? '🚫 Spam Detected'
                      : '✅ Legitimate Email'}
                  </h3>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="text-center text-sm text-slate-500">
          <p>
            This demo uses a FastAPI backend and a machine learning model to
            classify emails as spam or legitimate.
          </p>
        </div>
      </div>
    </div>
  );
}
