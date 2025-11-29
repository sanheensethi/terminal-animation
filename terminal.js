// Canvas Setup
const canvas = document.getElementById('terminalCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;

// Animation State
let animationId = null;
let startTime = null;
let isPlaying = false;
let speed = 1;
let mediaRecorder = null;
let recordedChunks = [];

// Terminal Configuration
const TERMINAL = {
    // Window chrome
    headerHeight: 50,
    padding: 30,
    borderRadius: 12,

    // Colors - Dracula/GitHub Dark theme
    bgColor: '#0d1117',
    headerColor: '#161b22',
    textColor: '#c9d1d9',
    promptUser: '#7ee787',
    promptAt: '#c9d1d9',
    promptHost: '#79c0ff',
    promptPath: '#a371f7',
    promptSymbol: '#c9d1d9',
    commandColor: '#f0f6fc',
    outputColor: '#8b949e',
    commentColor: '#6e7681',
    errorColor: '#f85149',
    successColor: '#3fb950',
    warningColor: '#d29922',
    blueColor: '#58a6ff',
    cyanColor: '#39c5cf',
    magentaColor: '#bc8cff',
    yellowColor: '#e3b341',

    // Button colors
    closeBtn: '#ff5f56',
    minimizeBtn: '#ffbd2e',
    maximizeBtn: '#27c93f',

    // Font
    fontSize: 22,
    lineHeight: 32,
    fontFamily: 'JetBrains Mono, Fira Code, monospace'
};

// Terminal state
let terminalLines = [];
let currentLineIndex = 0;
let currentCharIndex = 0;
let cursorVisible = true;
let lastCursorBlink = 0;
let scrollOffset = 0;

// DevOps Commands Script
const SCRIPT = [
    {
        type: 'comment',
        text: '# 🚀 DevOps Basics - Essential Linux Commands',
        delay: 500
    },
    {
        type: 'empty',
        delay: 300
    },
    {
        type: 'comment',
        text: '# 📁 1. File System Navigation',
        delay: 800
    },
    {
        type: 'command',
        text: 'pwd',
        delay: 100,
        output: [
            { text: '/home/devops', color: 'output' }
        ]
    },
    {
        type: 'command',
        text: 'ls -la',
        delay: 100,
        output: [
            { text: 'total 48', color: 'output' },
            { text: 'drwxr-xr-x  5 devops devops 4096 Nov 29 10:30 ', color: 'output', suffix: '.', suffixColor: 'blue' },
            { text: 'drwxr-xr-x 23 root   root   4096 Nov 28 09:15 ', color: 'output', suffix: '..', suffixColor: 'blue' },
            { text: '-rw-r--r--  1 devops devops  220 Nov 25 14:20 ', color: 'output', suffix: '.bashrc', suffixColor: 'cyan' },
            { text: 'drwxr-xr-x  3 devops devops 4096 Nov 29 10:25 ', color: 'output', suffix: 'projects', suffixColor: 'blue' },
            { text: '-rw-r--r--  1 devops devops 1205 Nov 29 09:45 ', color: 'output', suffix: 'docker-compose.yml', suffixColor: 'yellow' },
            { text: 'drwxr-xr-x  8 devops devops 4096 Nov 29 10:30 ', color: 'output', suffix: '.git', suffixColor: 'blue' },
        ]
    },
    {
        type: 'command',
        text: 'cd projects && ls',
        delay: 100,
        output: [
            { text: 'api-server  frontend  infrastructure  scripts', color: 'blue' }
        ]
    },
    {
        type: 'empty',
        delay: 400
    },
    {
        type: 'comment',
        text: '# 🐳 2. Docker Commands',
        delay: 800
    },
    {
        type: 'command',
        text: 'docker --version',
        delay: 100,
        output: [
            { text: 'Docker version 24.0.7, build afdd53b', color: 'output' }
        ]
    },
    {
        type: 'command',
        text: 'docker ps',
        delay: 100,
        output: [
            { text: 'CONTAINER ID   IMAGE          STATUS          PORTS                    NAMES', color: 'cyan' },
            { text: 'a1b2c3d4e5f6   nginx:latest   Up 2 hours      0.0.0.0:80->80/tcp       web-server', color: 'output' },
            { text: 'f6e5d4c3b2a1   redis:alpine   Up 2 hours      0.0.0.0:6379->6379/tcp   cache', color: 'output' },
            { text: 'b2c3d4e5f6a1   postgres:15    Up 2 hours      0.0.0.0:5432->5432/tcp   database', color: 'output' },
        ]
    },
    {
        type: 'command',
        text: 'docker images | head -5',
        delay: 100,
        output: [
            { text: 'REPOSITORY      TAG       IMAGE ID       CREATED        SIZE', color: 'cyan' },
            { text: 'nginx           latest    a6bd71f48f68   2 weeks ago    187MB', color: 'output' },
            { text: 'redis           alpine    2ac5d3f9c0e5   3 weeks ago    41MB', color: 'output' },
            { text: 'postgres        15        75b7a6e8c9d2   4 weeks ago    425MB', color: 'output' },
            { text: 'node            20-slim   8b3c4d5e6f7a   5 weeks ago    243MB', color: 'output' },
        ]
    },
    {
        type: 'empty',
        delay: 400
    },
    {
        type: 'comment',
        text: '# 📊 3. System Monitoring',
        delay: 800
    },
    {
        type: 'command',
        text: 'df -h | head -6',
        delay: 100,
        output: [
            { text: 'Filesystem      Size  Used Avail Use% Mounted on', color: 'cyan' },
            { text: '/dev/sda1       100G   45G   55G  45% /', color: 'output' },
            { text: '/dev/sdb1       500G  120G  380G  24% /data', color: 'output' },
            { text: 'tmpfs           7.8G  1.2M  7.8G   1% /run', color: 'output' },
            { text: '/dev/sdc1       1.0T  650G  350G  65% /backup', color: 'warning' },
        ]
    },
    {
        type: 'command',
        text: 'free -h',
        delay: 100,
        output: [
            { text: '              total        used        free      shared  buff/cache   available', color: 'cyan' },
            { text: 'Mem:           15Gi       4.2Gi       8.1Gi       256Mi       3.1Gi        10Gi', color: 'output' },
            { text: 'Swap:         2.0Gi          0B       2.0Gi', color: 'output' },
        ]
    },
    {
        type: 'command',
        text: 'uptime',
        delay: 100,
        output: [
            { text: ' 10:35:42 up 45 days,  3:22,  2 users,  load average: 0.52, 0.48, 0.45', color: 'output' }
        ]
    },
    {
        type: 'empty',
        delay: 400
    },
    {
        type: 'comment',
        text: '# 🌐 4. Network Commands',
        delay: 800
    },
    {
        type: 'command',
        text: 'ip addr show eth0 | grep inet',
        delay: 100,
        output: [
            { text: '    inet ', color: 'output', suffix: '192.168.1.100/24', suffixColor: 'success' },
            { text: ' brd 192.168.1.255 scope global eth0', color: 'output' },
            { text: '    inet6 ', color: 'output', suffix: 'fe80::1', suffixColor: 'success' },
            { text: '/64 scope link', color: 'output' },
        ]
    },
    {
        type: 'command',
        text: 'curl -s ifconfig.me',
        delay: 100,
        output: [
            { text: '203.45.167.89', color: 'success' }
        ]
    },
    {
        type: 'command',
        text: 'netstat -tlnp | head -5',
        delay: 100,
        output: [
            { text: 'Proto Recv-Q Send-Q Local Address           State       PID/Program', color: 'cyan' },
            { text: 'tcp        0      0 0.0.0.0:22              LISTEN      1234/sshd', color: 'output' },
            { text: 'tcp        0      0 0.0.0.0:80              LISTEN      5678/nginx', color: 'output' },
            { text: 'tcp        0      0 0.0.0.0:443             LISTEN      5678/nginx', color: 'output' },
            { text: 'tcp        0      0 127.0.0.1:5432          LISTEN      9012/postgres', color: 'output' },
        ]
    },
    {
        type: 'empty',
        delay: 400
    },
    {
        type: 'comment',
        text: '# 🔧 5. Git Operations',
        delay: 800
    },
    {
        type: 'command',
        text: 'cd ~/projects/api-server && git status',
        delay: 100,
        output: [
            { text: 'On branch ', color: 'output', suffix: 'main', suffixColor: 'success' },
            { text: "Your branch is up to date with 'origin/main'.", color: 'output' },
            { text: '', color: 'output' },
            { text: 'Changes not staged for commit:', color: 'warning' },
            { text: '  modified:   src/server.js', color: 'error' },
            { text: '  modified:   config/database.yml', color: 'error' },
            { text: '', color: 'output' },
            { text: 'Untracked files:', color: 'warning' },
            { text: '  src/utils/helper.js', color: 'error' },
        ]
    },
    {
        type: 'command',
        text: 'git log --oneline -5',
        delay: 100,
        output: [
            { text: 'a1b2c3d ', color: 'yellow', suffix: '(HEAD -> main, origin/main) ', suffixColor: 'success', suffix2: 'feat: add user auth', suffix2Color: 'output' },
            { text: 'e4f5g6h ', color: 'yellow', suffix: 'fix: resolve memory leak', suffix2Color: 'output' },
            { text: 'i7j8k9l ', color: 'yellow', suffix: 'docs: update README', suffix2Color: 'output' },
            { text: 'm0n1o2p ', color: 'yellow', suffix: 'refactor: clean up routes', suffix2Color: 'output' },
            { text: 'q3r4s5t ', color: 'yellow', suffix: 'feat: implement caching', suffix2Color: 'output' },
        ]
    },
    {
        type: 'empty',
        delay: 400
    },
    {
        type: 'comment',
        text: '# 🔐 6. Process & Permissions',
        delay: 800
    },
    {
        type: 'command',
        text: 'ps aux | grep nginx',
        delay: 100,
        output: [
            { text: 'root      1234  0.0  0.1  12456  2048 ?  Ss   09:00   0:00 nginx: master process', color: 'output' },
            { text: 'www-data  1235  0.0  0.2  13568  4096 ?  S    09:00   0:02 nginx: worker process', color: 'output' },
            { text: 'www-data  1236  0.0  0.2  13568  4096 ?  S    09:00   0:02 nginx: worker process', color: 'output' },
        ]
    },
    {
        type: 'command',
        text: 'chmod 755 deploy.sh && ls -l deploy.sh',
        delay: 100,
        output: [
            { text: '-rwxr-xr-x 1 devops devops 2048 Nov 29 10:30 ', color: 'output', suffix: 'deploy.sh', suffixColor: 'success' },
        ]
    },
    {
        type: 'empty',
        delay: 400
    },
    {
        type: 'comment',
        text: '# 🚀 7. Service Management (systemctl)',
        delay: 800
    },
    {
        type: 'command',
        text: 'sudo systemctl status nginx',
        delay: 100,
        output: [
            { text: '● nginx.service - A high performance web server', color: 'success' },
            { text: '     Loaded: loaded (/lib/systemd/system/nginx.service; enabled)', color: 'output' },
            { text: '     Active: ', color: 'output', suffix: 'active (running)', suffixColor: 'success', suffix2: ' since Mon 2024-11-29 09:00:00 UTC', suffix2Color: 'output' },
            { text: '   Main PID: 1234 (nginx)', color: 'output' },
            { text: '      Tasks: 3 (limit: 4915)', color: 'output' },
            { text: '     Memory: 8.5M', color: 'output' },
            { text: '        CPU: 125ms', color: 'output' },
        ]
    },
    {
        type: 'empty',
        delay: 400
    },
    {
        type: 'comment',
        text: '# 📦 8. Package Management',
        delay: 800
    },
    {
        type: 'command',
        text: 'apt list --installed 2>/dev/null | wc -l',
        delay: 100,
        output: [
            { text: '542', color: 'success' }
        ]
    },
    {
        type: 'command',
        text: 'which python3 node docker',
        delay: 100,
        output: [
            { text: '/usr/bin/python3', color: 'output' },
            { text: '/usr/bin/node', color: 'output' },
            { text: '/usr/bin/docker', color: 'output' },
        ]
    },
    {
        type: 'empty',
        delay: 400
    },
    {
        type: 'comment',
        text: '# ✅ DevOps Basics Complete! Follow for more 🔥',
        delay: 500
    },
    {
        type: 'empty',
        delay: 1000
    },
];

// Color mapping
function getColor(colorName) {
    const colors = {
        'output': TERMINAL.outputColor,
        'comment': TERMINAL.commentColor,
        'error': TERMINAL.errorColor,
        'success': TERMINAL.successColor,
        'warning': TERMINAL.warningColor,
        'blue': TERMINAL.blueColor,
        'cyan': TERMINAL.cyanColor,
        'magenta': TERMINAL.magentaColor,
        'yellow': TERMINAL.yellowColor,
        'command': TERMINAL.commandColor,
    };
    return colors[colorName] || TERMINAL.textColor;
}

// Draw terminal window
function drawTerminalWindow() {
    // Drop shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;

    // Main window background
    ctx.fillStyle = TERMINAL.bgColor;
    roundRect(ctx, 40, 40, W - 80, H - 80, TERMINAL.borderRadius);
    ctx.fill();

    ctx.shadowColor = 'transparent';

    // Header bar
    ctx.fillStyle = TERMINAL.headerColor;
    roundRectTop(ctx, 40, 40, W - 80, TERMINAL.headerHeight, TERMINAL.borderRadius);
    ctx.fill();

    // Traffic light buttons
    const btnY = 40 + TERMINAL.headerHeight / 2;
    const btnRadius = 8;

    // Close button
    ctx.fillStyle = TERMINAL.closeBtn;
    ctx.beginPath();
    ctx.arc(80, btnY, btnRadius, 0, Math.PI * 2);
    ctx.fill();

    // Minimize button
    ctx.fillStyle = TERMINAL.minimizeBtn;
    ctx.beginPath();
    ctx.arc(110, btnY, btnRadius, 0, Math.PI * 2);
    ctx.fill();

    // Maximize button
    ctx.fillStyle = TERMINAL.maximizeBtn;
    ctx.beginPath();
    ctx.arc(140, btnY, btnRadius, 0, Math.PI * 2);
    ctx.fill();

    // Title
    ctx.fillStyle = TERMINAL.textColor;
    ctx.font = `500 16px ${TERMINAL.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText('devops@linux-server: ~/projects', W / 2, btnY + 5);
    ctx.textAlign = 'left';
}

function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function roundRectTop(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height);
    ctx.lineTo(x, y + height);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

// Draw prompt
function drawPrompt(x, y) {
    ctx.font = `500 ${TERMINAL.fontSize}px ${TERMINAL.fontFamily}`;

    // user
    ctx.fillStyle = TERMINAL.promptUser;
    ctx.fillText('devops', x, y);
    x += ctx.measureText('devops').width;

    // @
    ctx.fillStyle = TERMINAL.promptAt;
    ctx.fillText('@', x, y);
    x += ctx.measureText('@').width;

    // host
    ctx.fillStyle = TERMINAL.promptHost;
    ctx.fillText('linux', x, y);
    x += ctx.measureText('linux').width;

    // :
    ctx.fillStyle = TERMINAL.promptAt;
    ctx.fillText(':', x, y);
    x += ctx.measureText(':').width;

    // path
    ctx.fillStyle = TERMINAL.promptPath;
    ctx.fillText('~', x, y);
    x += ctx.measureText('~').width;

    // $
    ctx.fillStyle = TERMINAL.promptSymbol;
    ctx.fillText('$ ', x, y);
    x += ctx.measureText('$ ').width;

    return x;
}

// Line renderer
class TerminalLine {
    constructor(type, content, colorInfo = null) {
        this.type = type; // 'prompt', 'output', 'comment', 'empty'
        this.content = content;
        this.colorInfo = colorInfo;
        this.displayedChars = 0;
        this.isComplete = false;
    }

    getFullLength() {
        return this.content.length;
    }

    draw(ctx, x, y, isCurrentLine = false) {
        ctx.font = `500 ${TERMINAL.fontSize}px ${TERMINAL.fontFamily}`;

        if (this.type === 'empty') {
            this.isComplete = true;
            return;
        }

        if (this.type === 'comment') {
            ctx.fillStyle = TERMINAL.commentColor;
            const text = this.content.substring(0, this.displayedChars);
            ctx.fillText(text, x, y);

            if (isCurrentLine && cursorVisible && !this.isComplete) {
                const cursorX = x + ctx.measureText(text).width;
                drawCursor(cursorX, y);
            }
            return;
        }

        if (this.type === 'prompt') {
            const promptEndX = drawPrompt(x, y);
            const text = this.content.substring(0, this.displayedChars);
            ctx.fillStyle = TERMINAL.commandColor;
            ctx.fillText(text, promptEndX, y);

            if (isCurrentLine && cursorVisible) {
                const cursorX = promptEndX + ctx.measureText(text).width;
                drawCursor(cursorX, y);
            }
            return;
        }

        if (this.type === 'output') {
            // Complex output with multiple colors
            if (this.colorInfo) {
                let currentX = x;

                // Main text
                ctx.fillStyle = getColor(this.colorInfo.color);
                ctx.fillText(this.colorInfo.text, currentX, y);
                currentX += ctx.measureText(this.colorInfo.text).width;

                // Suffix
                if (this.colorInfo.suffix) {
                    ctx.fillStyle = getColor(this.colorInfo.suffixColor);
                    ctx.fillText(this.colorInfo.suffix, currentX, y);
                    currentX += ctx.measureText(this.colorInfo.suffix).width;
                }

                // Suffix2
                if (this.colorInfo.suffix2) {
                    ctx.fillStyle = getColor(this.colorInfo.suffix2Color || 'output');
                    ctx.fillText(this.colorInfo.suffix2, currentX, y);
                }
            } else {
                ctx.fillStyle = TERMINAL.outputColor;
                ctx.fillText(this.content, x, y);
            }

            this.isComplete = true;
            return;
        }
    }
}

function drawCursor(x, y) {
    ctx.fillStyle = TERMINAL.textColor;
    ctx.fillRect(x, y - TERMINAL.fontSize + 4, 12, TERMINAL.fontSize + 2);
}

// Animation state machine
let scriptIndex = 0;
let phase = 'idle'; // 'typing', 'output', 'waiting', 'idle'
let phaseStartTime = 0;
let outputLineIndex = 0;
let displayLines = [];
let currentTypingLine = null;

function animate(timestamp) {
    if (!startTime) startTime = timestamp;

    const elapsed = (timestamp - startTime) * speed;

    // Clear canvas
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, W, H);

    // Draw terminal window
    drawTerminalWindow();

    // Update cursor blink
    if (timestamp - lastCursorBlink > 530) {
        cursorVisible = !cursorVisible;
        lastCursorBlink = timestamp;
    }

    // Process script
    processScript(elapsed);

    // Draw all lines
    drawLines();

    // Continue animation if not complete
    if (isPlaying && scriptIndex < SCRIPT.length) {
        animationId = requestAnimationFrame(animate);
    } else if (scriptIndex >= SCRIPT.length && phase === 'idle') {
        // Animation complete
        isPlaying = false;
        if (mediaRecorder && mediaRecorder.state === 'recording') {
            setTimeout(() => mediaRecorder.stop(), 1000);
        }
        document.getElementById('status').textContent = '✓ Complete!';
        // Keep drawing cursor
        animationId = requestAnimationFrame(animate);
    } else {
        animationId = requestAnimationFrame(animate);
    }
}

function processScript(elapsed) {
    if (scriptIndex >= SCRIPT.length) return;

    const currentScript = SCRIPT[scriptIndex];

    switch (phase) {
        case 'idle':
            // Start new script item
            phase = 'waiting';
            phaseStartTime = elapsed;
            break;

        case 'waiting':
            // Wait before starting
            if (elapsed - phaseStartTime > (currentScript.delay || 500)) {
                if (currentScript.type === 'empty') {
                    displayLines.push(new TerminalLine('empty', ''));
                    scriptIndex++;
                    phase = 'idle';
                } else if (currentScript.type === 'comment') {
                    currentTypingLine = new TerminalLine('comment', currentScript.text);
                    displayLines.push(currentTypingLine);
                    phase = 'typing';
                    phaseStartTime = elapsed;
                } else if (currentScript.type === 'command') {
                    currentTypingLine = new TerminalLine('prompt', currentScript.text);
                    displayLines.push(currentTypingLine);
                    phase = 'typing';
                    phaseStartTime = elapsed;
                }
            }
            break;

        case 'typing':
            // Type characters
            const typingSpeed = 35; // ms per character
            const charsToShow = Math.floor((elapsed - phaseStartTime) / typingSpeed);

            if (currentTypingLine) {
                currentTypingLine.displayedChars = Math.min(charsToShow, currentTypingLine.getFullLength());

                if (currentTypingLine.displayedChars >= currentTypingLine.getFullLength()) {
                    currentTypingLine.isComplete = true;

                    if (currentScript.type === 'command' && currentScript.output) {
                        phase = 'output';
                        phaseStartTime = elapsed;
                        outputLineIndex = 0;
                    } else {
                        scriptIndex++;
                        phase = 'idle';
                    }
                }
            }
            break;

        case 'output':
            // Show output lines
            const outputDelay = 80; // ms per output line
            const linesToShow = Math.floor((elapsed - phaseStartTime) / outputDelay);

            while (outputLineIndex < linesToShow && outputLineIndex < currentScript.output.length) {
                const outputInfo = currentScript.output[outputLineIndex];
                const line = new TerminalLine('output', outputInfo.text, outputInfo);
                line.isComplete = true;
                displayLines.push(line);
                outputLineIndex++;
            }

            if (outputLineIndex >= currentScript.output.length) {
                scriptIndex++;
                phase = 'idle';
            }
            break;
    }
}

function drawLines() {
    const contentTop = 40 + TERMINAL.headerHeight + 20;
    const contentBottom = H - 80 - 20;
    const maxVisibleLines = Math.floor((contentBottom - contentTop) / TERMINAL.lineHeight);

    // Calculate scroll
    if (displayLines.length > maxVisibleLines) {
        scrollOffset = displayLines.length - maxVisibleLines;
    }

    // Clip to content area
    ctx.save();
    ctx.beginPath();
    ctx.rect(40, contentTop, W - 80, contentBottom - contentTop);
    ctx.clip();

    // Draw visible lines
    const startLine = scrollOffset;
    const endLine = Math.min(displayLines.length, startLine + maxVisibleLines + 1);

    for (let i = startLine; i < endLine; i++) {
        const line = displayLines[i];
        const y = contentTop + (i - scrollOffset) * TERMINAL.lineHeight + TERMINAL.lineHeight;
        const isCurrentLine = (i === displayLines.length - 1) && !line.isComplete;

        line.draw(ctx, 40 + TERMINAL.padding, y, isCurrentLine);
    }

    // Draw cursor on last complete line if animation is done
    if (displayLines.length > 0 && scriptIndex >= SCRIPT.length) {
        const lastLine = displayLines[displayLines.length - 1];
        if (lastLine.isComplete && cursorVisible) {
            const y = contentTop + (displayLines.length - 1 - scrollOffset) * TERMINAL.lineHeight + TERMINAL.lineHeight;
            let x = 40 + TERMINAL.padding;

            if (lastLine.type === 'prompt') {
                ctx.font = `500 ${TERMINAL.fontSize}px ${TERMINAL.fontFamily}`;
                // Measure prompt
                const promptText = 'devops@linux:~$ ';
                x += ctx.measureText(promptText).width + ctx.measureText(lastLine.content).width;
            }

            // Draw waiting cursor on new line
            const newY = y + TERMINAL.lineHeight;
            const promptEndX = drawPrompt(40 + TERMINAL.padding, newY);
            drawCursor(promptEndX, newY);
        }
    }

    ctx.restore();
}

// Control functions
function startAnimation() {
    if (isPlaying) return;

    resetAnimation();
    isPlaying = true;
    document.getElementById('status').textContent = '▶ Playing...';
    animationId = requestAnimationFrame(animate);
}

function resetAnimation() {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    isPlaying = false;
    startTime = null;
    scriptIndex = 0;
    phase = 'idle';
    phaseStartTime = 0;
    outputLineIndex = 0;
    displayLines = [];
    currentTypingLine = null;
    scrollOffset = 0;
    cursorVisible = true;

    // Clear canvas and draw initial state
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, W, H);
    drawTerminalWindow();

    document.getElementById('status').textContent = '';
}

function setSpeed(value) {
    speed = parseFloat(value);
}

function startRecording() {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
        return;
    }

    recordedChunks = [];

    const stream = canvas.captureStream(60);
    mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: 8000000
    });

    mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
            recordedChunks.push(e.data);
        }
    };

    mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = 'devops-terminal-animation.webm';
        a.click();

        URL.revokeObjectURL(url);
        document.getElementById('status').textContent = '✓ Video saved!';
    };

    mediaRecorder.start();
    document.getElementById('status').textContent = '⏺ Recording...';

    startAnimation();
}

// Initial draw
resetAnimation();

// Draw initial prompt with cursor
ctx.font = `500 ${TERMINAL.fontSize}px ${TERMINAL.fontFamily}`;
const contentTop = 40 + TERMINAL.headerHeight + 20;
const promptEndX = drawPrompt(40 + TERMINAL.padding, contentTop + TERMINAL.lineHeight);
drawCursor(promptEndX, contentTop + TERMINAL.lineHeight);
