import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import LabelEncoder
import re

TRAINING_DATA = [
    # CRITICAL
    ("OTP: 847291 expires in 5 minutes for login", "Your one-time password", "Gmail", "critical"),
    ("OTP: 334821 valid for 10 minutes", "Use this OTP to verify your account", "Gmail", "critical"),
    ("Account blocked due to suspicious activity", "Verify now to restore access", "Gmail", "critical"),
    ("Payment failed: ₹4200 transaction declined", "Your payment could not be processed", "Paytm", "critical"),
    ("URGENT: CVV mismatch detected on your card", "Please verify your card details immediately", "Gmail", "critical"),
    ("Emergency: Server down, production affected", "Immediate action required", "Gmail", "critical"),
    ("Your account will be blocked in 24 hours", "Verify your identity to prevent this", "Gmail", "critical"),
    ("UPI payment of ₹15000 failed", "Transaction could not be completed", "Paytm", "critical"),
    ("Verify now or lose access to your account", "Security alert from your bank", "Gmail", "critical"),
    ("OTP expires in 2 minutes: 991023", "Do not share this with anyone", "Paytm", "critical"),
    ("Critical: Database backup failed", "Immediate attention required", "Gmail", "critical"),
    ("Your card CVV was used for unauthorized transaction", "Block card immediately", "Paytm", "critical"),
    ("Password reset requested from unknown device", "Verify or deny this request", "Gmail", "critical"),
    ("Urgent: Complete KYC in 24 hours", "Account will be suspended otherwise", "Paytm", "critical"),
    ("Emergency meeting: All hands now", "CEO called emergency session", "Gmail", "critical"),

    # HIGH
    ("Meeting invite: Product review at 2pm today", "Please confirm your attendance", "Gmail", "high"),
    ("Invoice #4421 due today — ₹4,200", "Payment deadline is today", "Gmail", "high"),
    ("Ravi: Meeting postponed to 3pm", "Please update your calendar", "WhatsApp", "high"),
    ("Deadline reminder: Submit report by EOD", "Project report due today", "Gmail", "high"),
    ("You have been assigned to ticket #4821", "Please review and respond", "Gmail", "high"),
    ("Delivery today: Your package arrives between 2-4pm", "Be available to receive", "Gmail", "high"),
    ("From: Manager — Please review PR #234", "Code review requested", "Gmail", "high"),
    ("Team Alpha: Build deployed successfully to prod", "Deployment complete", "WhatsApp", "high"),
    ("Priya replied to your comment on the doc", "View the latest comment", "Gmail", "high"),
    ("Interview scheduled for tomorrow 10am", "Prepare your documents", "Gmail", "high"),
    ("Your order is 10 minutes away", "Track your delivery", "Zomato", "high"),
    ("Payment of ₹500 received from Ankit", "UPI transfer successful", "Paytm", "high"),
    ("Mom: Are you coming home tonight?", "Reply when free", "WhatsApp", "high"),
    ("Client meeting in 30 minutes", "Join the call on time", "Gmail", "high"),
    ("New connection request from CTO at Google", "View profile", "LinkedIn", "high"),
    ("Your subscription expires tomorrow", "Renew to avoid interruption", "Gmail", "high"),
    ("Job offer received: Senior Developer role", "Review the offer letter", "Gmail", "high"),
    ("Sprint planning starts in 1 hour", "Join the meeting", "WhatsApp", "high"),
    ("Payment gateway is down — urgent fix needed", "Team notified", "Gmail", "high"),
    ("Ravi assigned you task: Fix login bug", "Due today EOD", "Gmail", "high"),

    # MEDIUM
    ("Priya Sharma commented on your post", "See what she said", "LinkedIn", "medium"),
    ("You have 3 new connection requests", "Grow your network", "LinkedIn", "medium"),
    ("IPL: MI vs CSK live now", "Watch the match", "News", "medium"),
    ("Markets update: Sensex up 200 points", "View market summary", "News", "medium"),
    ("Rate your last order from Dominos", "Share your experience", "Zomato", "medium"),
    ("New feature released in your app", "Check what's new", "Gmail", "medium"),
    ("Your post reached 1200 people", "View insights", "Instagram", "medium"),
    ("Job alert: Python Developer at Infosys", "Apply now", "LinkedIn", "medium"),
    ("Breaking: New education policy announced", "Read the full story", "News", "medium"),
    ("Your weekly analytics report is ready", "View performance", "Gmail", "medium"),
    ("Reminder: Team lunch tomorrow", "Don't forget", "WhatsApp", "medium"),
    ("New comment on your article", "Someone engaged with your content", "LinkedIn", "medium"),
    ("App update available: Version 3.2.1", "See what's new", "Gmail", "medium"),
    ("Survey: Rate your experience with us", "Takes 2 minutes", "Gmail", "medium"),
    ("Your blog post got 50 new views", "Content is performing well", "Gmail", "medium"),
    ("Tech Talk livestream starting now", "50K people watching", "YouTube", "medium"),
    ("Webinar reminder: AI in healthcare tomorrow", "Register now", "Gmail", "medium"),
    ("GitHub: PR merged to main branch", "Deployment triggered", "Gmail", "medium"),
    ("Server CPU at 75%", "Monitor performance", "Gmail", "medium"),
    ("Weather alert: Heavy rain expected", "Plan your commute", "News", "medium"),

    # LOW
    ("@design.india liked your reel", "View your reel", "Instagram", "low"),
    ("New follower: @travel_lover_99", "They followed you", "Instagram", "low"),
    ("PewDiePie uploaded a new video", "Watch now", "YouTube", "low"),
    ("10 people liked your photo", "View your post", "Instagram", "low"),
    ("Someone viewed your LinkedIn profile", "See who's interested", "LinkedIn", "low"),
    ("Your story expires in 4 hours", "View or extend", "Instagram", "low"),
    ("New video from your subscription", "Watch when free", "YouTube", "low"),
    ("Trending now: Top 10 memes of the week", "Watch trending content", "YouTube", "low"),
    ("@friend123 mentioned you in a story", "View the story", "Instagram", "low"),
    ("Throwback: Your photo from 3 years ago", "See the memory", "Instagram", "low"),
    ("5 people reacted to your comment", "View reactions", "LinkedIn", "low"),
    ("Your YouTube channel gained 10 subscribers", "Keep creating", "YouTube", "low"),
    ("Someone shared your post", "View the share", "LinkedIn", "low"),
    ("New podcast episode available", "Listen when ready", "YouTube", "low"),
    ("20 people are watching your live", "Keep going", "Instagram", "low"),

    # SPAM
    ("50% OFF — Flash sale ends tonight!", "Shop now before it's gone", "Gmail", "spam"),
    ("Flat 40% off — order before 8pm", "Limited time offer", "Zomato", "spam"),
    ("You have been selected as a winner!", "Claim your prize now", "Gmail", "spam"),
    ("FREE iPhone 15 — Claim now!", "You're the lucky winner", "Gmail", "spam"),
    ("Offer ends in 2 hours — 70% discount", "Don't miss out", "Gmail", "spam"),
    ("Get 10% cashback today only", "Use code SAVE10", "Paytm", "spam"),
    ("Summer sale: Up to 80% off everything", "Shop till you drop", "Gmail", "spam"),
    ("Congratulations! You've won ₹50,000", "Click to claim your reward", "Gmail", "spam"),
    ("New follower: @cheap_deals_india", "They want to sell you stuff", "Instagram", "spam"),
    ("Flash sale: 3 hours only!", "Brands you love at half price", "Gmail", "spam"),
    ("Unknown: You won a prize! Click here", "Claim before it expires", "WhatsApp", "spam"),
    ("Get rich quick with this one trick", "Thousands already earning", "Gmail", "spam"),
    ("Your profile was viewed 100 times — boost now", "Upgrade to premium", "LinkedIn", "spam"),
    ("Free delivery on all orders above ₹99", "Order now", "Zomato", "spam"),
    ("Earn ₹5000 daily working from home", "Join thousands of earners", "Gmail", "spam"),
    ("Special offer for you — don't miss", "Exclusive deal expires tonight", "Gmail", "spam"),
    ("Buy 1 Get 1 free — today only", "Limited stock available", "Gmail", "spam"),
    ("Win big with our lottery — register free", "Your lucky day is here", "Gmail", "spam"),
    ("Referral bonus: Invite and earn ₹500", "Limited time offer", "Paytm", "spam"),
    ("Mega sale: Everything must go!", "Prices slashed up to 90%", "Gmail", "spam"),
]

LABEL_TO_SCORE = {
    "critical": 92,
    "high": 78,
    "medium": 52,
    "low": 22,
    "spam": 8,
}

CRITICAL_KEYWORDS = [
    "otp", "payment failed", "emergency", "urgent", "expires in",
    "verify now", "cvv", "account blocked", "password reset", "kyc",
    "suspicious", "unauthorized", "block card", "immediate action"
]
HIGH_KEYWORDS = [
    "meeting", "invoice", "deadline", "replied", "assigned to you",
    "delivery today", "due today", "interview", "offer", "renewal",
    "expires tomorrow", "submitted", "from:"
]
SPAM_KEYWORDS = [
    "50% off", "flash sale", "free", "claim now", "offer ends",
    "winner", "selected", "congratulations", "lucky", "earn", "bonus",
    "mega sale", "discount", "limited time", "don't miss", "shop now",
    "buy 1 get 1", "referral"
]

SOURCE_PRIORITY = {
    "Gmail": 1.15,
    "Paytm": 1.20,
    "WhatsApp": 1.10,
    "LinkedIn": 0.95,
    "News": 0.85,
    "Zomato": 0.80,
    "Instagram": 0.70,
    "YouTube": 0.65,
}


class NotificationClassifier:
    def __init__(self):
        self.pipeline = None
        self.label_encoder = LabelEncoder()
        self._train()

    def _train(self):
        texts = [f"{t} {b}" for t, b, _, _ in TRAINING_DATA]
        labels = [l for _, _, _, l in TRAINING_DATA]

        self.label_encoder.fit(labels)
        y = self.label_encoder.transform(labels)

        self.pipeline = Pipeline([
            ("tfidf", TfidfVectorizer(
                ngram_range=(1, 2),
                max_features=2000,
                sublinear_tf=True
            )),
            ("clf", LogisticRegression(
                max_iter=1000,
                C=5.0,
                class_weight="balanced"
            ))
        ])
        self.pipeline.fit(texts, y)

    def _check_keywords(self, text_lower):
        for kw in CRITICAL_KEYWORDS:
            if kw in text_lower:
                return "critical", f"Critical keyword detected: '{kw}'"
        for kw in SPAM_KEYWORDS:
            if kw in text_lower:
                return "spam", f"Promotional language detected: '{kw}'"
        for kw in HIGH_KEYWORDS:
            if kw in text_lower:
                return "high", f"Priority keyword detected: '{kw}'"
        return None, None

    def classify(self, title: str, body: str, source: str) -> dict:
        text = f"{title} {body}"
        text_lower = text.lower()

        kw_label, kw_reason = self._check_keywords(text_lower)

        text_pred = self.pipeline.predict([text])[0]
        ml_label = self.label_encoder.inverse_transform([text_pred])[0]
        proba = self.pipeline.predict_proba([text])[0]
        confidence = float(np.max(proba))

        if kw_label == "critical":
            final_label = "critical"
            base_score = 92.0
            reason_text = kw_reason
        elif kw_label == "spam":
            final_label = "spam"
            base_score = 8.0
            reason_text = kw_reason
        elif kw_label == "high" and ml_label in ("critical", "high", "medium"):
            final_label = "high"
            base_score = 78.0
            reason_text = kw_reason
        else:
            final_label = ml_label
            base_score = float(LABEL_TO_SCORE.get(ml_label, 50))
            reason_text = f"ML classification: {ml_label} content pattern"

        multiplier = SOURCE_PRIORITY.get(source, 1.0)
        score = min(99.0, max(1.0, base_score * multiplier))

        score_variation = np.random.uniform(-4, 4)
        score = min(99.0, max(1.0, score + score_variation))

        reason = f"Score {int(score)}: {reason_text} from {source}"

        return {
            "score": round(score, 1),
            "label": final_label,
            "reason": reason,
            "confidence": round(confidence, 2),
        }


_classifier_instance = None


def get_classifier() -> NotificationClassifier:
    global _classifier_instance
    if _classifier_instance is None:
        _classifier_instance = NotificationClassifier()
    return _classifier_instance
