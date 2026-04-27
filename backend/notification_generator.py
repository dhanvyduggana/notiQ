import random
from datetime import datetime, timedelta

NOTIFICATION_TEMPLATES = {
    "WhatsApp": [
        ("Mom", "Did you have lunch today?", "Checking in on you"),
        ("Ravi Kumar", "Meeting postponed to 3pm", "Please update your calendar"),
        ("Team Alpha", "Build deployed successfully to prod!", "CI/CD pipeline completed"),
        ("Priya", "Can we catch up tomorrow?", "Let me know when you're free"),
        ("Unknown", "You won a prize! Click here to claim", "Congratulations winner"),
        ("Dad", "Call me when you're free", "Need to talk about something"),
        ("Ankit Sharma", "The report is ready for review", "Please check and approve"),
        ("Neha", "Happy birthday! 🎂", "Hope you have a wonderful day"),
        ("Office Group", "Friday lunch at 1pm — confirm attendance", "All are invited"),
        ("Amit", "Can you send me the project files?", "Need them for the presentation"),
        ("Sneha", "Reminder: team call at 4pm", "Don't miss it"),
        ("Kiran", "Thanks for the help yesterday!", "Really appreciated it"),
        ("Boss", "Great work on the presentation!", "Client loved it"),
        ("Unknown", "Free recharge offer — forward to 10 friends", "Get ₹100 recharge free"),
        ("Delivery", "Your package will arrive today between 2-5pm", "OTP: 4821 for delivery"),
    ],
    "Gmail": [
        ("HDFC Bank", "OTP: 847291 — expires in 5 minutes", "Use this to complete your login"),
        ("Flipkart", "Invoice #4421 due today — ₹4,200", "Your order payment is pending"),
        ("Calendar", "Meeting invite: Product review at 2pm", "Please confirm attendance"),
        ("Flipkart", "50% OFF Summer Sale — Shop Now!", "Limited time offer on electronics"),
        ("HR Team", "Your leave request has been approved", "Enjoy your time off"),
        ("GitHub", "New pull request assigned to you", "Please review PR #234 by EOD"),
        ("SBI", "OTP: 334821 valid for 10 minutes", "Do not share with anyone"),
        ("Boss", "Deadline reminder: Submit report by EOD today", "This is urgent"),
        ("Amazon", "Your order has been shipped", "Expected delivery: Tomorrow"),
        ("IRCTC", "Your ticket for Delhi-Mumbai is confirmed", "PNR: 4820938471"),
        ("Naukri", "3 companies viewed your profile today", "You have new interview requests"),
        ("IT Security", "Unusual login detected on your account", "Verify now to secure"),
        ("Paytm", "Payment of ₹15,000 failed — retry now", "Transaction could not be processed"),
        ("Newsletter", "Top 10 tech news this week", "Your weekly digest is ready"),
        ("Zomato", "Your Zomato Pro membership expires tomorrow", "Renew to keep benefits"),
    ],
    "Instagram": [
        ("@design.india", "liked your reel", "See your content performance"),
        ("@techguru_india", "started following you", "Check out their profile"),
        ("@cheap_deals_99", "started following you", "New follower notification"),
        ("Instagram", "Your post reached 1,200 people!", "View detailed insights"),
        ("@ravi_photography", "commented on your photo", "See what they said"),
        ("@sale_deals_india", "started following you", "Account may be promotional"),
        ("Instagram", "Your story expires in 4 hours", "View or let it expire"),
        ("@college_friends", "mentioned you in a story", "View before it disappears"),
        ("Instagram", "10 people liked your photo", "Your post is doing well"),
        ("@foodie_india", "shared your recipe post", "Your content is spreading"),
        ("Instagram", "New message request from @unknown_acc", "Review the message"),
        ("@travel_vibes99", "reacted to your story", "They loved your story"),
    ],
    "LinkedIn": [
        ("Priya Sharma", "commented on your post about AI trends", "View the discussion"),
        ("LinkedIn", "You have 3 new connection requests", "Grow your professional network"),
        ("LinkedIn Jobs", "Job alert: Senior Python Developer at Google", "Apply before it closes"),
        ("Rahul Verma", "endorsed your Python skill", "Your profile is growing"),
        ("LinkedIn", "Your post got 50 reactions this week", "Great engagement!"),
        ("TCS Recruiter", "Interested in your profile for a senior role", "View the opportunity"),
        ("LinkedIn", "5 people viewed your profile today", "See who's interested"),
        ("Amit CEO", "shared your article with their network", "Your content is reaching more people"),
        ("LinkedIn", "Complete your profile to get 3x more views", "Add your skills"),
        ("Tech Community", "New job posting matches your skills", "Senior Dev at Microsoft"),
    ],
    "Zomato": [
        ("Zomato", "Your order from Dominos is 10 minutes away!", "Track in real time"),
        ("Zomato", "Flat 40% off — order before 8pm tonight", "Use code SAVE40"),
        ("Zomato", "Rate your last order from Biryani House", "Share your experience"),
        ("Zomato", "Your favourite restaurant is open now", "Order Dominos pizza"),
        ("Zomato", "Free delivery on orders above ₹199 today", "Order your favourites"),
        ("Zomato", "Midnight cravings? We deliver 24/7", "Order now"),
        ("Zomato Pro", "Your Pro membership saves you ₹150 this month", "Keep ordering"),
        ("Zomato", "New restaurant near you: The Biryani Co.", "4.5 stars, 200+ reviews"),
    ],
    "Paytm": [
        ("Paytm", "Payment of ₹500 received from Ankit Sharma", "UPI transfer successful"),
        ("Paytm", "Your UPI transaction of ₹1,200 to Swiggy failed", "Retry the payment"),
        ("Paytm", "Get 10% cashback on recharges today", "Use code RECHARGE10"),
        ("Paytm", "Your FASTag balance is low: ₹45 remaining", "Recharge now"),
        ("Paytm", "OTP: 728491 for your bank transaction", "Valid for 5 minutes only"),
        ("Paytm", "₹200 credited to your Paytm wallet", "From referral bonus"),
        ("Bank Alert", "Transaction of ₹5,000 debited from your account", "If not you, call bank"),
        ("Paytm", "New UPI offer: Send money, earn rewards", "Limited time cashback"),
    ],
    "News": [
        ("Times of India", "BREAKING: New national education policy announced", "Read the full story"),
        ("NDTV", "IPL 2025: MI vs CSK — Live score updates", "Match starts in 30 minutes"),
        ("Economic Times", "Markets hit all-time high: Sensex crosses 75,000", "View market analysis"),
        ("BBC India", "Heavy rain alert for Mumbai and Pune today", "Take necessary precautions"),
        ("TechCrunch India", "OpenAI launches new model: GPT-5 available now", "Major AI breakthrough"),
        ("Reuters", "RBI keeps interest rates unchanged in latest meeting", "Read policy statement"),
        ("Cricbuzz", "India vs Australia: Match highlights and scorecard", "Catch the action"),
        ("Economic Times", "Infosys announces 10,000 fresh hires this quarter", "Tech hiring bounces back"),
        ("The Hindu", "New metro line opens in Bengaluru today", "View route map"),
    ],
    "YouTube": [
        ("Fireship", "I built a full-stack app in 100 seconds", "New video from your subscription"),
        ("YouTube", "Tech Talk Live — 50K people watching now", "Join the livestream"),
        ("Kurzgesagt", "The universe is weirder than you think", "New video uploaded"),
        ("YouTube", "Your subscription to TechWithTim expires tomorrow", "Renew to keep access"),
        ("MrBeast", "I spent 24 hours in a box — new challenge video", "Watch now"),
        ("YouTube", "Recommended for you: Top 10 coding tips 2025", "Based on your history"),
        ("Dhruv Rathee", "New video: India's economy explained", "Educational content"),
        ("YouTube", "Your channel gained 25 new subscribers this week", "Keep creating content"),
        ("Two Minute Papers", "New AI research paper explained", "Latest in machine learning"),
    ],
}

SOURCE_COLORS = {
    "WhatsApp": "#25D366",
    "Gmail": "#EA4335",
    "Instagram": "#E1306C",
    "LinkedIn": "#0A66C2",
    "Zomato": "#E23744",
    "Paytm": "#002970",
    "News": "#FF6B00",
    "YouTube": "#FF0000",
}


def generate_notification(source: str = None, minutes_ago: int = None) -> dict:
    if source is None:
        weights = [25, 20, 12, 10, 8, 10, 8, 7]
        source = random.choices(list(NOTIFICATION_TEMPLATES.keys()), weights=weights)[0]

    templates = NOTIFICATION_TEMPLATES[source]
    sender, title, body = random.choice(templates)

    if minutes_ago is not None:
        ts = datetime.utcnow() - timedelta(minutes=minutes_ago)
    else:
        ts = datetime.utcnow()

    return {
        "source": source,
        "sender": sender,
        "title": title,
        "body": body,
        "timestamp": ts,
        "color": SOURCE_COLORS.get(source, "#6366F1"),
    }


def generate_seed_notifications(count: int = 80) -> list:
    notifications = []
    for i in range(count):
        minutes_ago = random.randint(1, 120)
        source_weights = [25, 20, 12, 10, 8, 10, 8, 7]
        source = random.choices(list(NOTIFICATION_TEMPLATES.keys()), weights=source_weights)[0]
        notif = generate_notification(source=source, minutes_ago=minutes_ago)
        notifications.append(notif)

    notifications.sort(key=lambda x: x["timestamp"], reverse=True)
    return notifications
