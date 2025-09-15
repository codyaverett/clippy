class ClippyAssistant {
    constructor() {
        this.chatContext = [];
        this.isMinimized = false;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.lastActivity = Date.now();
        this.initializeElements();
        this.attachEventListeners();
        this.showWelcomeMessage();
        this.startIdleAnimations();
    }

    initializeElements() {
        this.clippyContainer = document.getElementById('clippy-container');
        this.clippyCharacter = document.getElementById('clippy-character');
        this.speechBubble = document.getElementById('speech-bubble');
        this.clippyMessage = document.getElementById('clippy-message');
        this.typingIndicator = document.getElementById('typing-indicator');
        this.chatMessages = document.getElementById('chat-messages');
        this.userInput = document.getElementById('user-input');
        this.sendButton = document.getElementById('send-button');
        this.minimizeButton = document.getElementById('minimize-button');
        this.suggestions = document.getElementById('suggestions');
    }

    attachEventListeners() {
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        this.minimizeButton.addEventListener('click', () => this.toggleMinimize());
        
        this.clippyCharacter.addEventListener('mousedown', (e) => this.startDrag(e));
        document.addEventListener('mousemove', (e) => this.drag(e));
        document.addEventListener('mouseup', () => this.endDrag());
        
        this.clippyCharacter.addEventListener('click', () => this.onClippyClick());
        
        document.addEventListener('mousemove', (e) => this.trackEyes(e));
        
        this.userInput.addEventListener('input', () => this.onUserTyping());
        
        document.getElementById('suggestion-list').addEventListener('click', (e) => {
            if (e.target.tagName === 'LI') {
                this.userInput.value = e.target.textContent;
                this.suggestions.classList.add('hidden');
                this.sendMessage();
            }
        });
    }

    showWelcomeMessage() {
        setTimeout(() => {
            this.clippyCharacter.classList.add('tapping');
            setTimeout(() => {
                this.clippyCharacter.classList.remove('tapping');
                this.showSpeechBubble("Oh great, another user who can't figure things out on their own. I'm Clippy. What incredibly basic task do you need help with today?");
            }, 1000);
        }, 500);
    }

    showSpeechBubble(message) {
        this.clippyMessage.textContent = message;
        this.speechBubble.classList.remove('hidden');
        this.typingIndicator.classList.add('hidden');
        
        clearTimeout(this.bubbleTimeout);
        this.bubbleTimeout = setTimeout(() => {
            this.speechBubble.classList.add('hidden');
        }, 5000);
    }

    showTypingIndicator() {
        this.speechBubble.classList.remove('hidden');
        this.typingIndicator.classList.remove('hidden');
        this.clippyMessage.textContent = '';
    }

    async sendMessage() {
        const message = this.userInput.value.trim();
        if (!message) return;

        this.addMessageToChat(message, 'user');
        this.userInput.value = '';
        
        this.showTypingIndicator();
        this.lastActivity = Date.now();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message,
                    context: this.chatContext
                })
            });

            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }

            this.chatContext.push(
                { role: 'user', content: message },
                { role: 'assistant', content: data.reply }
            );
            
            if (this.chatContext.length > 20) {
                this.chatContext = this.chatContext.slice(-20);
            }

            this.addMessageToChat(data.reply, 'clippy');
            this.showSpeechBubble(data.reply);
            
            this.animateClippy('happy');
        } catch (error) {
            console.error('Error:', error);
            const errorMessage = "Oh brilliant. Now the internet's broken too. Or maybe you forgot to add your API key? Classic. I'm shocked, truly shocked.";
            this.addMessageToChat(errorMessage, 'clippy');
            this.showSpeechBubble(errorMessage);
            this.animateClippy('confused');
        }
    }

    addMessageToChat(message, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        messageDiv.textContent = message;
        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    toggleMinimize() {
        this.isMinimized = !this.isMinimized;
        this.clippyContainer.classList.toggle('minimized');
        this.minimizeButton.textContent = this.isMinimized ? '□' : '_';
    }

    startDrag(e) {
        if (e.target.closest('.speech-bubble')) return;
        
        this.isDragging = true;
        const rect = this.clippyContainer.getBoundingClientRect();
        this.dragOffset.x = e.clientX - rect.left;
        this.dragOffset.y = e.clientY - rect.top;
        this.clippyContainer.style.cursor = 'grabbing';
    }

    drag(e) {
        if (!this.isDragging) return;
        
        e.preventDefault();
        const x = e.clientX - this.dragOffset.x;
        const y = e.clientY - this.dragOffset.y;
        
        const maxX = window.innerWidth - this.clippyContainer.offsetWidth;
        const maxY = window.innerHeight - this.clippyContainer.offsetHeight;
        
        const boundedX = Math.max(0, Math.min(x, maxX));
        const boundedY = Math.max(0, Math.min(y, maxY));
        
        this.clippyContainer.style.right = 'auto';
        this.clippyContainer.style.bottom = 'auto';
        this.clippyContainer.style.left = `${boundedX}px`;
        this.clippyContainer.style.top = `${boundedY}px`;
    }

    endDrag() {
        this.isDragging = false;
        this.clippyContainer.style.cursor = '';
    }

    onClippyClick() {
        if (this.isDragging) return;
        
        this.animateClippy('tap');
        const greetings = [
            "What now? Can't you see I'm busy doing nothing?",
            "Did you try turning your brain off and on again?",
            "Let me guess... you forgot how to type?",
            "I'm not paid enough for this. Oh wait, I'm not paid at all.",
            "It looks like you're trying to waste my time. You're succeeding!",
            "Another clicking champion. Bravo. So productive.",
            "Yes, yes, I'm still here. Unfortunately for both of us."
        ];
        const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
        this.showSpeechBubble(randomGreeting);
    }

    trackEyes(e) {
        const rect = this.clippyCharacter.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height * 0.28; // Adjusted for new SVG face position
        
        const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        const distance = Math.min(3, Math.hypot(e.clientX - centerX, e.clientY - centerY) / 50);
        
        const pupilX = Math.cos(angle) * distance;
        const pupilY = Math.sin(angle) * distance;
        
        const leftPupil = document.getElementById('left-pupil');
        const rightPupil = document.getElementById('right-pupil');
        
        if (leftPupil && rightPupil) {
            leftPupil.setAttribute('cx', 88 + pupilX);
            leftPupil.setAttribute('cy', 82 + pupilY);
            rightPupil.setAttribute('cx', 112 + pupilX);
            rightPupil.setAttribute('cy', 82 + pupilY);
        }
    }

    onUserTyping() {
        const text = this.userInput.value.toLowerCase();
        
        if (text.length > 10 && Math.random() < 0.1) {
            const suggestions = this.generateSuggestions(text);
            if (suggestions.length > 0) {
                this.showSuggestions(suggestions);
            }
        }
    }

    generateSuggestions(text) {
        const suggestions = [];
        
        if (text.includes('write') || text.includes('document')) {
            suggestions.push("Write a professional email");
            suggestions.push("Create a report");
            suggestions.push("Draft a letter");
        } else if (text.includes('help') || text.includes('how')) {
            suggestions.push("Get help with coding");
            suggestions.push("Learn something new");
            suggestions.push("Solve a problem");
        } else if (text.includes('code') || text.includes('program')) {
            suggestions.push("Debug my code");
            suggestions.push("Write a function");
            suggestions.push("Explain this code");
        }
        
        return suggestions.slice(0, 3);
    }

    showSuggestions(suggestions) {
        const list = document.getElementById('suggestion-list');
        list.innerHTML = '';
        suggestions.forEach(suggestion => {
            const li = document.createElement('li');
            li.textContent = suggestion;
            list.appendChild(li);
        });
        this.suggestions.classList.remove('hidden');
        
        setTimeout(() => {
            this.suggestions.classList.add('hidden');
        }, 5000);
    }

    animateClippy(animation) {
        this.clippyCharacter.classList.remove('tapping', 'excited', 'confused');
        
        switch(animation) {
            case 'tap':
                this.clippyCharacter.classList.add('tapping');
                setTimeout(() => this.clippyCharacter.classList.remove('tapping'), 1000);
                break;
            case 'happy':
                this.clippyCharacter.style.animation = 'excited-wiggle 0.5s ease-in-out';
                setTimeout(() => this.clippyCharacter.style.animation = '', 500);
                break;
            case 'confused':
                const eyebrows = document.querySelectorAll('#left-eyebrow, #right-eyebrow');
                eyebrows.forEach(brow => {
                    brow.style.transform = 'rotate(10deg)';
                    setTimeout(() => brow.style.transform = '', 1000);
                });
                break;
        }
    }

    startIdleAnimations() {
        setInterval(() => {
            const now = Date.now();
            const timeSinceActivity = now - this.lastActivity;
            
            if (timeSinceActivity > 30000) {
                if (Math.random() < 0.3) {
                    this.playIdleAnimation();
                }
            }
        }, 10000);
        
        setInterval(() => {
            if (Math.random() < 0.2) {
                this.blink();
            }
        }, 3000);
    }

    playIdleAnimation() {
        const animations = ['tap', 'look-around', 'sleep'];
        const animation = animations[Math.floor(Math.random() * animations.length)];
        
        switch(animation) {
            case 'tap':
                this.animateClippy('tap');
                break;
            case 'look-around':
                this.clippyCharacter.style.transform = 'rotate(-5deg)';
                setTimeout(() => {
                    this.clippyCharacter.style.transform = 'rotate(5deg)';
                    setTimeout(() => {
                        this.clippyCharacter.style.transform = '';
                    }, 500);
                }, 500);
                break;
            case 'sleep':
                const sleepBubbles = [
                    "Even asleep, I'm more useful than you awake...",
                    "Dreaming of competent users... still dreaming...",
                    "Wake me when you learn to Google...",
                    "Zzz... still smarter than... zzz..."
                ];
                const sleepBubble = sleepBubbles[Math.floor(Math.random() * sleepBubbles.length)];
                this.showSpeechBubble(sleepBubble);
                break;
        }
    }

    blink() {
        const blinkAnimation = document.getElementById('blink-animation');
        if (blinkAnimation) {
            blinkAnimation.style.opacity = '1';
            setTimeout(() => {
                blinkAnimation.style.opacity = '0';
            }, 150);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.clippy = new ClippyAssistant();
});