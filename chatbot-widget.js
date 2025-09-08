/**
 * Chatbot E-commerce Widget
 * Universal JavaScript widget que se puede embeber en cualquier tienda
 * Uso: <script src="https://tu-dominio.com/chatbot-widget.js"></script>
 */

(function() {
    'use strict';

    // Configuration
    const config = {
      apiUrl: window.CHATBOT_API_URL || 'http://localhost:3001',
      apiKey: window.CHATBOT_API_KEY || null,
      position: window.CHATBOT_POSITION || 'bottom-right',
      theme: window.CHATBOT_THEME || 'light',
      language: window.CHATBOT_LANGUAGE || 'es',
      storeId: window.CHATBOT_STORE_ID || detectStore(),
      platform: window.CHATBOT_PLATFORM || detectPlatform()
    };

    // Estilos CSS del widget
    const WIDGET_STYLES = `
        .chatbot-widget {
            position: fixed;
            z-index: 999999;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        
        .chatbot-widget.bottom-right {
            bottom: 20px;
            right: 20px;
        }
        
        .chatbot-widget.bottom-left {
            bottom: 20px;
            left: 20px;
        }
        
        .chatbot-widget.top-right {
            top: 20px;
            right: 20px;
        }
        
        .chatbot-widget.top-left {
            top: 20px;
            left: 20px;
        }
        
        .chatbot-button {
            width: 60px;
            height: 60px;
            border-radius: 50%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transition: all 0.3s ease;
        }
        
        .chatbot-button:hover {
            transform: scale(1.1);
            box-shadow: 0 6px 20px rgba(0,0,0,0.2);
        }
        
        .chatbot-button svg {
            width: 24px;
            height: 24px;
            fill: white;
        }
        
        .chatbot-container {
            position: absolute;
            bottom: 80px;
            right: 0;
            width: 350px;
            height: 500px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.12);
            display: none;
            flex-direction: column;
            overflow: hidden;
        }
        
        .chatbot-widget.bottom-left .chatbot-container {
            left: 0;
            right: auto;
        }
        
        .chatbot-widget.top-right .chatbot-container,
        .chatbot-widget.top-left .chatbot-container {
            bottom: auto;
            top: 80px;
        }
        
        .chatbot-widget.open .chatbot-container {
            display: flex;
        }
        
        .chatbot-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        
        .chatbot-header h3 {
            margin: 0;
            font-size: 16px;
            font-weight: 600;
        }
        
        .chatbot-close {
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            padding: 4px;
            border-radius: 4px;
            transition: background 0.2s;
        }
        
        .chatbot-close:hover {
            background: rgba(255,255,255,0.1);
        }
        
        .chatbot-messages {
            flex: 1;
            padding: 16px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        
        .chatbot-message {
            max-width: 80%;
            padding: 10px 14px;
            border-radius: 18px;
            font-size: 14px;
            line-height: 1.4;
        }
        
        .chatbot-message.user {
            background: #007bff;
            color: white;
            align-self: flex-end;
            margin-left: auto;
        }
        
        .chatbot-message.bot {
            background: #f1f3f5;
            color: #333;
            align-self: flex-start;
        }
        
        .chatbot-typing {
            display: flex;
            gap: 4px;
            padding: 10px 14px;
            background: #f1f3f5;
            border-radius: 18px;
            align-self: flex-start;
            max-width: 60px;
        }
        
        .chatbot-typing-dot {
            width: 6px;
            height: 6px;
            background: #999;
            border-radius: 50%;
            animation: chatbot-typing 1.4s infinite ease-in-out;
        }
        
        .chatbot-typing-dot:nth-child(1) { animation-delay: -0.32s; }
        .chatbot-typing-dot:nth-child(2) { animation-delay: -0.16s; }
        
        @keyframes chatbot-typing {
            0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
            40% { transform: scale(1); opacity: 1; }
        }
        
        .chatbot-input-container {
            padding: 16px;
            border-top: 1px solid #e9ecef;
            display: flex;
            gap: 8px;
        }
        
        .chatbot-input {
            flex: 1;
            border: 1px solid #ddd;
            border-radius: 20px;
            padding: 10px 16px;
            font-size: 14px;
            outline: none;
            resize: none;
            min-height: 20px;
            max-height: 80px;
        }
        
        .chatbot-input:focus {
            border-color: #007bff;
        }
        
        .chatbot-send {
            background: #007bff;
            border: none;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background 0.2s;
        }
        
        .chatbot-send:hover {
            background: #0056b3;
        }
        
        .chatbot-send:disabled {
            background: #ccc;
            cursor: not-allowed;
        }
        
        .chatbot-send svg {
            width: 16px;
            height: 16px;
            fill: white;
        }
        
        @media (max-width: 480px) {
            .chatbot-container {
                width: calc(100vw - 40px);
                height: calc(100vh - 100px);
                bottom: 80px;
                right: 20px;
                left: 20px;
            }
            
            .chatbot-widget.bottom-left .chatbot-container {
                left: 20px;
            }
        }
    `;

    // Detectar información de la tienda
    function detectStore() {
        if (window.Shopify) {
            return window.Shopify.shop || 'shopify-store';
        }
        return window.location.hostname;
    }

    function detectPlatform() {
        if (window.Shopify) return 'shopify';
        if (window.wc_add_to_cart_params || document.querySelector('.woocommerce')) return 'woocommerce';
        if (window.checkout || document.querySelector('[data-mage-init]')) return 'magento';
        return 'generic';
    }

    // Generar ID de sesión
    function getSessionId() {
        let sessionId = sessionStorage.getItem('chatbot-session-id');
        if (!sessionId) {
            sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('chatbot-session-id', sessionId);
        }
        return sessionId;
    }

    // Clase principal del widget
    class ChatbotWidget {
        constructor() {
            this.isOpen = false;
            this.isTyping = false;
            this.elements = {};
        }

        init() {
            this.injectStyles();
            this.createWidget();
            this.bindEvents();
            this.addWelcomeMessage();
        }

        injectStyles() {
            const style = document.createElement('style');
            style.textContent = WIDGET_STYLES;
            document.head.appendChild(style);
        }

        createWidget() {
            const widget = document.createElement('div');
            widget.id = 'chatbot-widget';
            widget.className = `chatbot-widget ${config.position}`;
            
            widget.innerHTML = `
                <button class="chatbot-button" id="chatbot-toggle">
                    <svg viewBox="0 0 24 24">
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
                    </svg>
                </button>
                <div class="chatbot-container" id="chatbot-container">
                    <div class="chatbot-header">
                        <h3>Asistente de Compras</h3>
                        <button class="chatbot-close" id="chatbot-close">✕</button>
                    </div>
                    <div class="chatbot-messages" id="chatbot-messages"></div>
                    <div class="chatbot-input-container">
                        <textarea 
                            class="chatbot-input" 
                            id="chatbot-input" 
                            placeholder="Escribe tu mensaje..."
                            rows="1"
                        ></textarea>
                        <button class="chatbot-send" id="chatbot-send">
                            <svg viewBox="0 0 24 24">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `;

            document.body.appendChild(widget);

            // Store element references
            this.elements = {
                widget: widget,
                toggle: document.getElementById('chatbot-toggle'),
                container: document.getElementById('chatbot-container'),
                close: document.getElementById('chatbot-close'),
                messages: document.getElementById('chatbot-messages'),
                input: document.getElementById('chatbot-input'),
                send: document.getElementById('chatbot-send')
            };
        }

        bindEvents() {
            this.elements.toggle.addEventListener('click', () => this.toggleChat());
            this.elements.close.addEventListener('click', () => this.closeChat());
            this.elements.send.addEventListener('click', () => this.sendMessage());
            
            this.elements.input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });

            this.elements.input.addEventListener('input', () => {
                this.elements.input.style.height = 'auto';
                this.elements.input.style.height = this.elements.input.scrollHeight + 'px';
            });
        }

        toggleChat() {
            if (this.isOpen) {
                this.closeChat();
            } else {
                this.openChat();
            }
        }

        openChat() {
            this.isOpen = true;
            this.elements.container.classList.add('open');
            this.elements.widget.classList.add('open');
            
            setTimeout(() => {
                if (this.isOpen) {
                    this.elements.input.focus();
                }
            }, 100);
        }

        closeChat() {
            this.isOpen = false;
            this.elements.container.classList.remove('open');
            this.elements.widget.classList.remove('open');
        }

        addWelcomeMessage() {
            this.addMessage('bot', '¡Hola! Soy tu asistente de compras. ¿En qué puedo ayudarte hoy?');
        }

        addMessage(type, content) {
            const message = document.createElement('div');
            message.className = `chatbot-message ${type}`;
            message.textContent = content;
            
            this.elements.messages.appendChild(message);
            this.scrollToBottom();
        }

        showTyping() {
            if (this.isTyping) return;
            
            this.isTyping = true;
            const typing = document.createElement('div');
            typing.className = 'chatbot-typing';
            typing.id = 'chatbot-typing';
            typing.innerHTML = `
                <div class="chatbot-typing-dot"></div>
                <div class="chatbot-typing-dot"></div>
                <div class="chatbot-typing-dot"></div>
            `;
            
            this.elements.messages.appendChild(typing);
            this.scrollToBottom();
        }

        hideTyping() {
            this.isTyping = false;
            const typing = document.getElementById('chatbot-typing');
            if (typing) {
                typing.remove();
            }
        }

        scrollToBottom() {
            this.elements.messages.scrollTop = this.elements.messages.scrollHeight;
        }

        async validateApiKey() {
            if (!config.apiKey) {
                console.error('Chatbot Widget: API key is required');
                return false;
            }

            try {
                const currentDomain = window.location.hostname;
                const response = await fetch(`${config.apiUrl}/api/api-keys/validate`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        apiKey: config.apiKey,
                        domain: currentDomain
                    })
                });

                if (!response.ok) {
                    console.error('Chatbot Widget: Invalid API key or domain not authorized');
                    return false;
                }

                const result = await response.json();
                return result.valid;
            } catch (error) {
                console.error('Chatbot Widget: Error validating API key:', error);
                return false;
            }
        }

        async sendMessage() {
            const message = this.elements.input.value.trim();
            if (!message) return;

            // Add user message
            this.addMessage('user', message);
            this.elements.input.value = '';
            this.elements.input.style.height = 'auto';

            // Show typing indicator
            this.showTyping();

            try {
                // Validate API key first
                const isValid = await this.validateApiKey();
                if (!isValid) {
                    this.hideTyping();
                    this.addMessage('bot', 'Lo siento, no tienes autorización para usar este chatbot.');
                    return;
                }

                // Send message to backend
                const response = await fetch(`${config.apiUrl}/api/chat/message`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${config.apiKey}`
                    },
                    body: JSON.stringify({
                        message: message,
                        storeUrl: window.location.origin,
                        conversationId: this.getConversationId(),
                        apiKey: config.apiKey
                    })
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                
                this.hideTyping();
                this.addMessage('bot', data.response || 'Lo siento, no pude procesar tu mensaje.');

            } catch (error) {
                console.error('Chatbot error:', error);
                this.hideTyping();
                this.addMessage('bot', 'Lo siento, hay un problema de conexión. Intenta de nuevo.');
            }
        }

        getConversationId() {
            let conversationId = localStorage.getItem('chatbot-conversation-id');
            if (!conversationId) {
                conversationId = 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
                localStorage.setItem('chatbot-conversation-id', conversationId);
            }
            return conversationId;
        }
    }

    // Inicializar el widget cuando el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initWidget);
    } else {
        initWidget();
    }

    async function initWidget() {
        // Verificar si ya existe el widget
        if (document.getElementById('chatbot-widget')) {
            return;
        }

        // Verificar API key antes de inicializar
        if (!config.apiKey) {
            console.error('Chatbot Widget: API key is required. Please set window.CHATBOT_API_KEY');
            return;
        }

        // Validar API key y dominio
        try {
            const currentDomain = window.location.hostname;
            const response = await fetch(`${config.apiUrl}/api/api-keys/validate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    apiKey: config.apiKey,
                    domain: currentDomain
                })
            });

            if (!response.ok) {
                console.error('Chatbot Widget: Invalid API key or domain not authorized for:', currentDomain);
                return;
            }

            const result = await response.json();
            if (!result.valid) {
                console.error('Chatbot Widget: API key validation failed');
                return;
            }

            // Crear el widget solo si la validación es exitosa
            const widget = new ChatbotWidget();
            widget.init();

            // Notificar que el widget está listo
            window.dispatchEvent(new CustomEvent('chatbot-ready', {
                detail: { 
                    storeId: config.storeId,
                    platform: config.platform,
                    apiKey: config.apiKey
                }
            }));
        } catch (error) {
            console.error('Chatbot Widget: Failed to validate API key:', error);
        }
    }

})();
