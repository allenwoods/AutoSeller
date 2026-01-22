// Customer types
export type Temperature = 'hot' | 'warm' | 'cold';
export type Emotion = 'positive' | 'neutral' | 'negative';
export type Gender = 'male' | 'female' | 'other';

export interface HistoryEvent {
  id: number;
  date: string;
  event_type: string;
  description: string;
  outcome?: string;
  notes?: string;
}

export interface Customer {
  id: number;
  name: string;
  age?: number;
  gender?: Gender;
  occupation?: string;
  company?: string;
  temperature: Temperature;
  emotion: Emotion;
  preferences: string[];
  vibe_summary?: string;
  sensitive_points: string[];
  product_ids: number[];
  avatar_url?: string;
  deal_value?: number;
  close_probability?: number;
  history: HistoryEvent[];
  created_at: string;
  updated_at: string;
}

// Product types
export type Trend = 'up' | 'down' | 'stable';
export type Status = 'good' | 'average' | 'poor';
export type Frequency = 'high' | 'medium' | 'low';

export interface RAGTrigger {
  id: number;
  keywords: string[];
  frequency: Frequency;
  response: string;
}

export interface Competitor {
  name: string;
  price?: number;
  strengths: string[];
  weaknesses: string[];
}

export interface VibeScript {
  vibe_type: string;
  script: string;
  energy_level?: string;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  original_price?: number;
  revenue: number;
  reach_out_count: number;
  turn_rate: number;
  trend: Trend;
  status: Status;
  pain_points: string[];
  category?: string;
  stock?: number;
  image_url?: string;
  vibe_scripts: VibeScript[];
  rag_triggers: RAGTrigger[];
  competitors: Competitor[];
  created_at: string;
  updated_at: string;
}

// Strategy types
export type AutomationLevel = 'L2' | 'L3' | 'L4';
export type HealthStatus = 'healthy' | 'review' | 'needs_optimization';
export type NodeType = 'opening' | 'question' | 'script' | 'closing';

export interface Condition {
  trigger_phrase: string;
  next_node_id: string;
}

export interface DecisionNode {
  id: string;
  node_type: NodeType;
  text: string;
  vibe_tags: string[];
  conditions: Condition[];
  duration_hint?: string;
}

export interface ABTestVariant {
  name: string;
  description: string;
  conversion_rate: number;
  response_rate: number;
  avg_call_duration?: string;
  is_winner: boolean;
}

export interface ABTestResult {
  variant_a: ABTestVariant;
  variant_b: ABTestVariant;
  confidence: number;
  started_at: string;
  ended_at?: string;
}

export interface TargetProfile {
  name: string;
  description?: string;
  icon?: string;
}

export interface Strategy {
  id: number;
  name: string;
  description?: string;
  total_sell: number;
  total_cost: number;
  reach_out_count: number;
  turn_rate: number;
  health: number;
  product_ids: number[];
  automation_level: AutomationLevel;
  voice_type?: string;
  tone?: string;
  persona_name?: string;
  is_active: boolean;
  decision_tree: DecisionNode[];
  ab_test?: ABTestResult;
  target_profiles: TargetProfile[];
  created_at: string;
  updated_at: string;
}

// Conversation types
export type ConversationStage = 'preparation' | 'ongoing' | 'analyze' | 'completed';
export type CallPhase = 'opening' | 'discovery' | 'presentation' | 'objection' | 'closing';
export type MessageRole = 'agent' | 'customer' | 'system';

export interface Message {
  id: number;
  role: MessageRole;
  content: string;
  timestamp: string;
  emotion_detected?: string;
  is_highlighted: boolean;
}

export interface ScoreCard {
  category: string;
  score: number;
  label: string;
  icon?: string;
  color?: string;
}

export interface CriticalMoment {
  timestamp: string;
  event_type: string;
  quote?: string;
  description: string;
  severity: string;
}

export interface AISuggestion {
  id: number;
  title: string;
  description: string;
  icon?: string;
  action_type?: string;
}

export interface ChecklistItem {
  id: number;
  text: string;
  is_completed: boolean;
}

export interface Conversation {
  id: number;
  customer_id: number;
  strategy_id?: number;
  product_ids: number[];
  stage: ConversationStage;
  current_phase?: CallPhase;
  messages: Message[];
  checklist: ChecklistItem[];
  score_cards: ScoreCard[];
  critical_moments: CriticalMoment[];
  ai_suggestions: AISuggestion[];
  duration_seconds: number;
  started_at?: string;
  ended_at?: string;
  created_at: string;
}

export interface CueResponse {
  cue_type: string;
  trigger_reason: string;
  suggested_response: string;
  confidence: number;
  auto_play_seconds: number;
}

// Dashboard types
export interface DailyBriefing {
  hot_leads_count: number;
  warm_leads_count: number;
  total_customers: number;
  segment: string;
  recommended_strategy: string;
  communication_tip: string;
  yesterday_review: string;
  new_insight: string;
}

export interface DashboardStats {
  active_items: number;
  countries: number;
  turn_rate: number;
  turn_rate_change: number;
  positive_rating: number;
  service_calls: number;
  service_calls_change: number;
  total_products: number;
  active_strategies: number;
}

export interface SmartAction {
  id: number;
  icon: string;
  title: string;
  subtitle: string;
  type: string;
  customer_id?: number;
}

// Persona types
export interface Persona {
  id: string;
  icon: string;
  name: string;
  description: string;
  preview: string;
  is_active: boolean;
}

// Config types
export interface AutomationLevelConfig {
  level: AutomationLevel;
  name: string;
  description: string;
}

export interface DemoMessage {
  role: 'agent' | 'customer';
  content: string;
  emotion?: string;
}

export interface MenuItem {
  icon: string;
  label: string;
  path: string;
  description: string;
}

// Agent types
export type DetectedIntent = 'objection' | 'interest' | 'question' | 'closing' | 'greeting' | 'neutral';
export type RecommendedAction = 'continue' | 'escalate' | 'schedule_callback' | 'close' | 'provide_info';
export type EmotionMatch = 'empathetic' | 'enthusiastic' | 'professional' | 'casual';

export interface AgentChatRequest {
  message: string;
  customer_id?: number;
  product_ids?: number[];
  strategy_id?: number;
  conversation_id?: number;
  context?: string;
}

export interface AgentChatResponse {
  suggested_response: string;
  confidence: number;
  reasoning: string;
  detected_intent: DetectedIntent;
  recommended_next_action: RecommendedAction;
  emotion_match: EmotionMatch;
  triggers_used: string[];
}

export interface IntentAnalysisRequest {
  intent: string;
}

export interface IntentAnalysisResponse {
  summary: string;
  recommended_products: number[];
  recommended_strategies: number[];
  recommended_customers: number[];
  key_insights: string[];
  suggested_approach: string;
}
