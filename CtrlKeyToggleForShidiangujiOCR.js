// ==UserScript==
// @name         Ctrl Key Toggle for Shidianguji OCR
// @namespace    http://tampermonkey.net/
// @version      0.9
// @description  Toggle Ctrl key long press for continuous word frame drawing on Shidianguji OCR with visual indicator
// @author       Liberty Lee, 豆包, Grok
// @match        https://edit.shidianguji.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    let isCtrlToggled = false;
    let intervalId = null;
    let statusIndicator = null;
    let hideTimeout = null;
    let isProcessingKey = false;

    // 创建状态提示UI
    function createStatusIndicator() {
        if (statusIndicator) return;

        statusIndicator = document.createElement('div');
        statusIndicator.id = 'ctrl-toggle-indicator';
        statusIndicator.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 10px 16px;
            border-radius: 8px;
            color: white;
            font-family: Arial, sans-serif;
            font-size: 14px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 99999;
            transition: all 0.3s ease;
            opacity: 0;
            transform: translateY(-10px);
            pointer-events: none;
            display: flex;
            align-items: center;
            gap: 8px;
        `;

        // 保持8x8px的小圆点
        const statusIcon = document.createElement('span');
        statusIcon.id = 'status-icon';
        statusIcon.style.cssText = `
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background-color: #ff4444; /* 红色关闭灯 */
        `;
        statusIndicator.appendChild(statusIcon);

        const statusText = document.createElement('span');
        statusText.id = 'status-text';
        statusText.textContent = 'Ctrl: 关闭';
        statusIndicator.appendChild(statusText);

        document.body.appendChild(statusIndicator);
    }

    function showIndicator() {
        if (!statusIndicator) return;

        if (hideTimeout) clearTimeout(hideTimeout);

        statusIndicator.style.opacity = '1';
        statusIndicator.style.transform = 'translateY(0)';

        if (!isCtrlToggled) {
            hideTimeout = setTimeout(hideIndicator, 1500);
        }
    }

    function hideIndicator() {
        if (!statusIndicator || isCtrlToggled) return;
        statusIndicator.style.opacity = '0';
        statusIndicator.style.transform = 'translateY(-10px)';
    }

    function updateStatusDisplay() {
        if (!statusIndicator) createStatusIndicator();

        const icon = document.getElementById('status-icon');
        const text = document.getElementById('status-text');

        if (isCtrlToggled) {
            // 统一深色背景，绿灯状态
            statusIndicator.style.backgroundColor = '#1e293b';
            icon.style.backgroundColor = '#10b981'; // 绿色开启灯
            text.textContent = 'Ctrl: 开启';
        } else {
            // 统一深色背景，红灯状态
            statusIndicator.style.backgroundColor = '#1e293b';
            icon.style.backgroundColor = '#ff4444'; // 红色关闭灯
            text.textContent = 'Ctrl: 关闭';
        }

        showIndicator();
    }

    // 核心逻辑保持不变
    function simulateCtrlKeyDown() {
        const ctrlKeyDownEvent = new KeyboardEvent('keydown', {
            key: 'Control',
            code: 'ControlLeft',
            ctrlKey: true,
            bubbles: true,
            cancelable: true,
            isTrusted: false
        });
        document.dispatchEvent(ctrlKeyDownEvent);
    }

    function simulateCtrlKeyUp() {
        const ctrlKeyUpEvent = new KeyboardEvent('keyup', {
            key: 'Control',
            code: 'ControlLeft',
            ctrlKey: false,
            bubbles: true,
            cancelable: true,
            isTrusted: false
        });
        document.dispatchEvent(ctrlKeyUpEvent);
    }

    function startCtrlToggle() {
        if (!isCtrlToggled && !isProcessingKey) {
            isProcessingKey = true;
            isCtrlToggled = true;
            intervalId = setInterval(simulateCtrlKeyDown, 100);
            updateStatusDisplay();
            isProcessingKey = false;
        }
    }

    function stopCtrlToggle() {
        if (isCtrlToggled && !isProcessingKey) {
            isProcessingKey = true;
            isCtrlToggled = false;
            clearInterval(intervalId);
            simulateCtrlKeyUp();
            updateStatusDisplay();
            isProcessingKey = false;
        }
    }

    createStatusIndicator();

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Control' && !event.repeat && event.isTrusted) {
            event.preventDefault();
            if (!isCtrlToggled) startCtrlToggle();
            else stopCtrlToggle();
        }
    });

    window.addEventListener('unload', () => {
        if (isCtrlToggled) stopCtrlToggle();
    });
})();
