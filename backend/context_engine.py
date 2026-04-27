from datetime import datetime

MODE_RULES = {
    "Work": {
        "threshold": 65,
        "blocked_sources": ["Instagram", "YouTube", "Zomato"],
        "description": "Work hours: social and entertainment blocked",
        "hours": "9:30 AM – 6:00 PM",
        "emoji": "💼"
    },
    "Focus": {
        "threshold": 80,
        "blocked_sources": ["Instagram", "YouTube", "Zomato", "News", "LinkedIn"],
        "description": "Focus mode: only critical messages get through",
        "hours": "Custom",
        "emoji": "🎯"
    },
    "Sleep": {
        "threshold": 88,
        "blocked_sources": ["Instagram", "YouTube", "Zomato", "News", "LinkedIn", "WhatsApp"],
        "description": "Sleep mode: emergencies and OTPs only",
        "hours": "11:00 PM – 7:00 AM",
        "emoji": "🌙"
    },
    "Commute": {
        "threshold": 50,
        "blocked_sources": ["YouTube"],
        "description": "Commute mode: moderate filtering active",
        "hours": "7:00–9:30 AM & 6–8 PM",
        "emoji": "🚌"
    },
    "Free": {
        "threshold": 0,
        "blocked_sources": [],
        "description": "Free time: all notifications allowed",
        "hours": "8:00 PM – 11:00 PM",
        "emoji": "🎉"
    },
}


class ContextEngine:
    def __init__(self):
        self._manual_mode = None

    def get_auto_mode(self) -> str:
        hour = datetime.now().hour
        minute = datetime.now().minute
        time_val = hour + minute / 60.0

        if time_val >= 23 or time_val < 7:
            return "Sleep"
        elif 7 <= time_val < 9.5:
            return "Commute"
        elif 9.5 <= time_val < 18:
            return "Work"
        elif 18 <= time_val < 20:
            return "Commute"
        else:
            return "Free"

    def get_current_mode(self) -> str:
        if self._manual_mode:
            return self._manual_mode
        return self.get_auto_mode()

    def set_manual_mode(self, mode: str):
        if mode in MODE_RULES:
            self._manual_mode = mode

    def clear_manual_mode(self):
        self._manual_mode = None

    def is_manual(self) -> bool:
        return self._manual_mode is not None

    def get_mode_rules(self, mode: str = None) -> dict:
        if mode is None:
            mode = self.get_current_mode()
        rules = MODE_RULES.get(mode, MODE_RULES["Work"])
        return {
            "mode": mode,
            "threshold": rules["threshold"],
            "blocked_sources": rules["blocked_sources"],
            "description": rules["description"],
            "hours": rules["hours"],
            "emoji": rules["emoji"],
            "is_manual": self.is_manual(),
            "auto_mode": self.get_auto_mode(),
        }

    def should_deliver(self, source: str, score: float, mode: str = None) -> tuple[bool, str]:
        if mode is None:
            mode = self.get_current_mode()
        rules = MODE_RULES.get(mode, MODE_RULES["Work"])

        if source in rules["blocked_sources"]:
            return False, f"{mode} mode: {source} is blocked during {rules['hours']}"

        if score < rules["threshold"]:
            return False, f"Score {int(score)} below {mode} threshold ({rules['threshold']})"

        return True, f"Delivered: score {int(score)} meets {mode} mode threshold"

    def get_all_modes(self) -> dict:
        return {name: {**rules} for name, rules in MODE_RULES.items()}


_engine_instance = None


def get_context_engine() -> ContextEngine:
    global _engine_instance
    if _engine_instance is None:
        _engine_instance = ContextEngine()
    return _engine_instance
