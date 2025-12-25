import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useCustomization } from "../contexts/CustomizationContext";
import { Monitor, Eye, Shield, BarChart3 } from "lucide-react";

export const CBTCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const cbt = customization.cbt;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            General Settings
          </CardTitle>
          <CardDescription>Configure exam behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="shuffle-questions">Shuffle Questions</Label>
            <Switch
              id="shuffle-questions"
              checked={cbt.general.shuffleQuestions}
              onCheckedChange={(v) => updateCustomization('cbt', { general: { shuffleQuestions: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="shuffle-options">Shuffle Options</Label>
            <Switch
              id="shuffle-options"
              checked={cbt.general.shuffleOptions}
              onCheckedChange={(v) => updateCustomization('cbt', { general: { shuffleOptions: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-timer">Show Timer</Label>
            <Switch
              id="show-timer"
              checked={cbt.general.showTimer}
              onCheckedChange={(v) => updateCustomization('cbt', { general: { showTimer: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="allow-review">Allow Review</Label>
            <Switch
              id="allow-review"
              checked={cbt.general.allowReview}
              onCheckedChange={(v) => updateCustomization('cbt', { general: { allowReview: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="auto-submit">Auto Submit on Time End</Label>
            <Switch
              id="auto-submit"
              checked={cbt.general.autoSubmit}
              onCheckedChange={(v) => updateCustomization('cbt', { general: { autoSubmit: v } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Display Settings
          </CardTitle>
          <CardDescription>Configure exam display</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="questions-per-page">Questions Per Page</Label>
            <Input
              id="questions-per-page"
              type="number"
              min={1}
              max={50}
              value={cbt.display.questionsPerPage}
              onChange={(e) => updateCustomization('cbt', { display: { questionsPerPage: parseInt(e.target.value) || 1 } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-progress">Show Progress</Label>
            <Switch
              id="show-progress"
              checked={cbt.display.showProgress}
              onCheckedChange={(v) => updateCustomization('cbt', { display: { showProgress: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-question-numbers">Show Question Numbers</Label>
            <Switch
              id="show-question-numbers"
              checked={cbt.display.showQuestionNumbers}
              onCheckedChange={(v) => updateCustomization('cbt', { display: { showQuestionNumbers: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="highlight-unanswered">Highlight Unanswered</Label>
            <Switch
              id="highlight-unanswered"
              checked={cbt.display.highlightUnanswered}
              onCheckedChange={(v) => updateCustomization('cbt', { display: { highlightUnanswered: v } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Settings
          </CardTitle>
          <CardDescription>Anti-cheating measures</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="prevent-copy">Prevent Copy/Paste</Label>
            <Switch
              id="prevent-copy"
              checked={cbt.security.preventCopyPaste}
              onCheckedChange={(v) => updateCustomization('cbt', { security: { preventCopyPaste: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="fullscreen">Fullscreen Mode</Label>
            <Switch
              id="fullscreen"
              checked={cbt.security.fullscreenMode}
              onCheckedChange={(v) => updateCustomization('cbt', { security: { fullscreenMode: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="disable-right-click">Disable Right Click</Label>
            <Switch
              id="disable-right-click"
              checked={cbt.security.disableRightClick}
              onCheckedChange={(v) => updateCustomization('cbt', { security: { disableRightClick: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="proctoring">Enable Proctoring</Label>
            <Switch
              id="proctoring"
              checked={cbt.security.proctoring}
              onCheckedChange={(v) => updateCustomization('cbt', { security: { proctoring: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="webcam">Require Webcam</Label>
            <Switch
              id="webcam"
              checked={cbt.security.webcamRequired}
              onCheckedChange={(v) => updateCustomization('cbt', { security: { webcamRequired: v } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Results Settings
          </CardTitle>
          <CardDescription>Configure result display</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="show-immediately">Show Immediately</Label>
            <Switch
              id="show-immediately"
              checked={cbt.results.showImmediately}
              onCheckedChange={(v) => updateCustomization('cbt', { results: { showImmediately: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-answers">Show Correct Answers</Label>
            <Switch
              id="show-answers"
              checked={cbt.results.showCorrectAnswers}
              onCheckedChange={(v) => updateCustomization('cbt', { results: { showCorrectAnswers: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-explanations">Show Explanations</Label>
            <Switch
              id="show-explanations"
              checked={cbt.results.showExplanations}
              onCheckedChange={(v) => updateCustomization('cbt', { results: { showExplanations: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="allow-retry">Allow Retry</Label>
            <Switch
              id="allow-retry"
              checked={cbt.results.allowRetry}
              onCheckedChange={(v) => updateCustomization('cbt', { results: { allowRetry: v } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max-retries">Max Retries</Label>
            <Input
              id="max-retries"
              type="number"
              min={0}
              max={10}
              value={cbt.results.maxRetries}
              onChange={(e) => updateCustomization('cbt', { results: { maxRetries: parseInt(e.target.value) || 0 } })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
