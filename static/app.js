// 多游戏积分榜 - 前端逻辑

const API_BASE = '/api';

// Toast 提示
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}

// 模态框
function openModal(content) {
    document.getElementById('modal-body').innerHTML = content;
    document.getElementById('modal').classList.add('active');
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
}

// 标签页切换
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.tab).classList.add('active');

        // 加载对应数据
        switch (tab.dataset.tab) {
            case 'players': loadPlayers(); break;
            case 'games': loadGames(); break;
            case 'scores': loadScoreForm(); break;
            case 'leaderboard': loadLeaderboard(); break;
            case 'logs': loadLogs(); break;
        }
    });
});

// ============ 玩家管理 ============

async function loadPlayers() {
    try {
        const res = await fetch(`${API_BASE}/players`);
        const players = await res.json();

        const list = document.getElementById('players-list');

        if (players.length === 0) {
            list.innerHTML = '<div class="empty-state">暂无玩家，添加一个吧</div>';
            return;
        }

        list.innerHTML = players.map(p => `
            <div class="list-item">
                <div class="list-item-info">
                    <div class="list-item-color" style="background: var(--primary)">${p.name[0].toUpperCase()}</div>
                    <div>
                        <div class="list-item-name">${p.name}</div>
                        <div class="list-item-meta">ID: ${p.id}</div>
                    </div>
                </div>
                <div class="list-item-actions">
                    <button class="btn btn-secondary" onclick="editPlayer('${p.id}', '${p.name}')">编辑</button>
                    <button class="btn btn-danger" onclick="deletePlayer('${p.id}', '${p.name}')">删除</button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        showToast('加载玩家失败', 'error');
    }
}

function showAddPlayerModal() {
    openModal(`
        <h3>添加玩家</h3>
        <form class="modal-form" onsubmit="addPlayer(event)">
            <div class="form-group">
                <label>玩家姓名</label>
                <input type="text" id="player-name" required placeholder="输入玩家姓名">
            </div>
            <button type="submit" class="btn btn-primary">添加</button>
        </form>
    `);
}

async function addPlayer(e) {
    e.preventDefault();
    const name = document.getElementById('player-name').value;

    try {
        const res = await fetch(`${API_BASE}/players`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });

        if (!res.ok) {
            const err = await res.json();
            showToast(err.error || '添加失败', 'error');
            return;
        }

        closeModal();
        showToast('玩家添加成功');
        loadPlayers();
    } catch (err) {
        showToast('添加失败', 'error');
    }
}

function editPlayer(id, name) {
    openModal(`
        <h3>编辑玩家</h3>
        <form class="modal-form" onsubmit="updatePlayer(event, '${id}')">
            <div class="form-group">
                <label>玩家姓名</label>
                <input type="text" id="edit-player-name" value="${name}" required>
            </div>
            <button type="submit" class="btn btn-primary">保存</button>
        </form>
    `);
}

async function updatePlayer(e, id) {
    e.preventDefault();
    const name = document.getElementById('edit-player-name').value;

    try {
        const res = await fetch(`${API_BASE}/players/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });

        if (!res.ok) {
            const err = await res.json();
            showToast(err.error || '更新失败', 'error');
            return;
        }

        closeModal();
        showToast('玩家更新成功');
        loadPlayers();
    } catch (err) {
        showToast('更新失败', 'error');
    }
}

async function deletePlayer(id, name) {
    if (!confirm(`确定删除玩家 "${name}" 吗？`)) return;

    try {
        const res = await fetch(`${API_BASE}/players/${id}`, {
            method: 'DELETE'
        });

        if (!res.ok) {
            showToast('删除失败，密码错误', 'error');
            return;
        }

        showToast('玩家删除成功');
        loadPlayers();
    } catch (err) {
        showToast('删除失败', 'error');
    }
}

// ============ 游戏管理 ============

async function loadGames() {
    try {
        const res = await fetch(`${API_BASE}/games`);
        const games = await res.json();

        const list = document.getElementById('games-list');

        if (games.length === 0) {
            list.innerHTML = '<div class="empty-state">暂无游戏，添加一个吧</div>';
            return;
        }

        list.innerHTML = games.map(g => `
            <div class="list-item">
                <div class="list-item-info">
                    <div class="list-item-color" style="background: ${g.color}">${g.name[0].toUpperCase()}</div>
                    <div>
                        <div class="list-item-name">${g.name}</div>
                        <div class="list-item-meta">ID: ${g.id}</div>
                    </div>
                </div>
                <div class="list-item-actions">
                    <button class="btn btn-secondary" onclick="editGame('${g.id}', '${g.name}', '${g.color}')">编辑</button>
                    <button class="btn btn-danger" onclick="deleteGame('${g.id}', '${g.name}')">删除</button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        showToast('加载游戏失败', 'error');
    }
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b', '#10b981', '#06b6d4', '#3b82f6'];

function showAddGameModal() {
    openModal(`
        <h3>添加游戏</h3>
        <form class="modal-form" onsubmit="addGame(event)">
            <div class="form-group">
                <label>游戏名称</label>
                <input type="text" id="game-name" required placeholder="输入游戏名称">
            </div>
            <div class="form-group">
                <label>选择颜色</label>
                <div class="color-picker">
                    ${COLORS.map((c, i) => `
                        <div class="color-option ${i === 0 ? 'selected' : ''}" style="background: ${c}" data-color="${c}" onclick="selectColor(this)"></div>
                    `).join('')}
                </div>
                <input type="hidden" id="game-color" value="${COLORS[0]}">
            </div>
            <button type="submit" class="btn btn-primary">添加</button>
        </form>
    `);
}

function selectColor(el) {
    document.querySelectorAll('.color-option').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    document.getElementById('game-color').value = el.dataset.color;
}

async function addGame(e) {
    e.preventDefault();
    const name = document.getElementById('game-name').value;
    const color = document.getElementById('game-color').value;

    try {
        const res = await fetch(`${API_BASE}/games`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, color })
        });

        if (!res.ok) {
            const err = await res.json();
            showToast(err.error || '添加失败', 'error');
            return;
        }

        closeModal();
        showToast('游戏添加成功');
        loadGames();
    } catch (err) {
        showToast('添加失败', 'error');
    }
}

function editGame(id, name, color) {
    openModal(`
        <h3>编辑游戏</h3>
        <form class="modal-form" onsubmit="updateGame(event, '${id}')">
            <div class="form-group">
                <label>游戏名称</label>
                <input type="text" id="edit-game-name" value="${name}" required>
            </div>
            <div class="form-group">
                <label>选择颜色</label>
                <div class="color-picker">
                    ${COLORS.map(c => `
                        <div class="color-option ${c === color ? 'selected' : ''}" style="background: ${c}" data-color="${c}" onclick="selectColor(this)"></div>
                    `).join('')}
                </div>
                <input type="hidden" id="edit-game-color" value="${color}">
            </div>
            <button type="submit" class="btn btn-primary">保存</button>
        </form>
    `);
}

async function updateGame(e, id) {
    e.preventDefault();
    const name = document.getElementById('edit-game-name').value;
    const color = document.getElementById('edit-game-color').value;

    try {
        const res = await fetch(`${API_BASE}/games/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, color })
        });

        if (!res.ok) {
            const err = await res.json();
            showToast(err.error || '更新失败', 'error');
            return;
        }

        closeModal();
        showToast('游戏更新成功');
        loadGames();
    } catch (err) {
        showToast('更新失败', 'error');
    }
}

async function deleteGame(id, name) {
    if (!confirm(`确定删除游戏 "${name}" 吗？这将同时删除所有相关积分记录。`)) return;

    try {
        const res = await fetch(`${API_BASE}/games/${id}`, {
            method: 'DELETE'
        });

        if (!res.ok) {
            showToast('删除失败，密码错误', 'error');
            return;
        }

        showToast('游戏删除成功');
        loadGames();
    } catch (err) {
        showToast('删除失败', 'error');
    }
}

// ============ 积分管理 ============

async function loadScoreForm() {
    try {
        const [gamesRes, playersRes] = await Promise.all([
            fetch(`${API_BASE}/games`),
            fetch(`${API_BASE}/players`)
        ]);

        const games = await gamesRes.json();
        const players = await playersRes.json();

        const gameSelect = document.getElementById('score-game');
        const playerSelect = document.getElementById('score-player');

        gameSelect.innerHTML = games.map(g =>
            `<option value="${g.id}">${g.name}</option>`
        ).join('');

        playerSelect.innerHTML = players.map(p =>
            `<option value="${p.id}">${p.name}</option>`
        ).join('');
    } catch (err) {
        showToast('加载表单失败', 'error');
    }
}

document.getElementById('score-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const game_id = document.getElementById('score-game').value;
    const player_id = document.getElementById('score-player').value;
    const change = parseInt(document.getElementById('score-change').value);

    try {
        const res = await fetch(`${API_BASE}/scores`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ game_id, player_id, change })
        });

        if (!res.ok) {
            const err = await res.json();
            showToast(err.error || '提交失败', 'error');
            return;
        }

        showToast(`积分 ${change >= 0 ? '增加' : '减少'}成功`);
        document.getElementById('score-change').value = '';
    } catch (err) {
        showToast('提交失败', 'error');
    }
});

// ============ 积分榜 ============

async function loadLeaderboard() {
    try {
        const [gamesRes, scoresRes] = await Promise.all([
            fetch(`${API_BASE}/games`),
            fetch(`${API_BASE}/scores`)
        ]);

        const games = await gamesRes.json();
        const scores = await scoresRes.json();

        const gameId = document.getElementById('leaderboard-game').value;
        const range = document.getElementById('leaderboard-range').value;

        // 更新游戏下拉框
        const gameSelect = document.getElementById('leaderboard-game');
        const currentValue = gameSelect.value;
        gameSelect.innerHTML = '<option value="">全部游戏</option>';
        games.forEach(g => {
            const opt = document.createElement('option');
            opt.value = g.id;
            opt.textContent = g.name;
            if (g.id === currentValue) opt.selected = true;
            gameSelect.appendChild(opt);
        });

        // 筛选数据
        let filteredScores = scores;

        if (range === 'today') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            filteredScores = scores.filter(s => new Date(s.created_at) >= today);
        } else if (range === 'month') {
            const monthStart = new Date();
            monthStart.setDate(1);
            monthStart.setHours(0, 0, 0, 0);
            filteredScores = scores.filter(s => new Date(s.created_at) >= monthStart);
        }

        // 按游戏分组
        const content = document.getElementById('leaderboard-content');

        if (games.length === 0) {
            content.innerHTML = '<div class="empty-state">暂无游戏数据</div>';
            return;
        }

        const targetGames = gameId ? games.filter(g => g.id === gameId) : games;

        let html = '';
        for (const game of targetGames) {
            // 该游戏的积分
            const gameScores = filteredScores.filter(s => s.game_id === game.id);

            // 按玩家汇总
            const playerTotals = {};
            gameScores.forEach(s => {
                if (!playerTotals[s.player_id]) {
                    playerTotals[s.player_id] = 0;
                }
                playerTotals[s.player_id] += s.change;
            });

            // 获取玩家名称
            const playersRes = await fetch(`${API_BASE}/players`);
            const players = await playersRes.json();
            const playerNames = {};
            players.forEach(p => playerNames[p.id] = p.name);

            // 转换为数组并排序
            const leaderboard = Object.entries(playerTotals)
                .map(([player_id, total]) => ({
                    player_id,
                    player_name: playerNames[player_id] || '未知',
                    total
                }))
                .sort((a, b) => b.total - a.total);

            html += `
                <div class="leaderboard-game">
                    <h3>
                        <span class="color-dot" style="background: ${game.color}"></span>
                        ${game.name}
                    </h3>
                    ${leaderboard.length === 0 ? '<div class="empty-state">暂无积分记录</div>' : `
                        <table class="score-table">
                            <thead>
                                <tr>
                                    <th>排名</th>
                                    <th>玩家</th>
                                    <th>积分</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${leaderboard.map((item, i) => `
                                    <tr>
                                        <td class="rank">#${i + 1}</td>
                                        <td>${item.player_name}</td>
                                        <td class="${item.total >= 0 ? 'score-positive' : 'score-negative'}">
                                            ${item.total >= 0 ? '+' : ''}${item.total}
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    `}
                </div>
            `;
        }

        content.innerHTML = html || '<div class="empty-state">暂无数据</div>';
    } catch (err) {
        showToast('加载积分榜失败', 'error');
    }
}

// ============ 操作日志 ============

async function loadLogs() {
    try {
        const res = await fetch(`${API_BASE}/logs`);
        const logs = await res.json();

        const list = document.getElementById('logs-list');

        if (logs.length === 0) {
            list.innerHTML = '<div class="empty-state">暂无操作日志</div>';
            return;
        }

        list.innerHTML = logs.slice().reverse().map(log => `
            <div class="log-item">
                <div>${log.detail}</div>
                <div class="log-item-time">${new Date(log.created_at).toLocaleString('zh-CN')}</div>
            </div>
        `).join('');
    } catch (err) {
        showToast('加载日志失败', 'error');
    }
}

// ============ 导入导出 ============

function showImportModal() {
    openModal(`
        <h3>导入数据</h3>
        <form class="modal-form" onsubmit="importData(event)">
            <div class="import-drop" id="import-drop" onclick="document.getElementById('import-file').click()">
                <input type="file" id="import-file" accept=".json" style="display:none" onchange="handleFileSelect(this)">
                <div id="file-name">点击选择 JSON 文件或拖拽到此处</div>
            </div>
            <button type="submit" class="btn btn-primary" id="import-btn" disabled>导入</button>
        </form>
    `);

    // 拖拽事件
    const drop = document.getElementById('import-drop');
    drop.addEventListener('dragover', (e) => {
        e.preventDefault();
        drop.classList.add('dragover');
    });
    drop.addEventListener('dragleave', () => {
        drop.classList.remove('dragover');
    });
    drop.addEventListener('drop', (e) => {
        e.preventDefault();
        drop.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.name.endsWith('.json')) {
            document.getElementById('import-file').files = e.dataTransfer.files;
            document.getElementById('file-name').textContent = file.name;
            document.getElementById('import-btn').disabled = false;
        }
    });
}

function handleFileSelect(input) {
    const file = input.files[0];
    if (file) {
        document.getElementById('file-name').textContent = file.name;
        document.getElementById('import-btn').disabled = false;
    }
}

let selectedImportFile = null;

document.getElementById('import-file')?.addEventListener('change', function() {
    selectedImportFile = this.files[0];
    if (selectedImportFile) {
        document.getElementById('file-name').textContent = selectedImportFile.name;
        document.getElementById('import-btn').disabled = false;
    }
});

async function importData(e) {
    e.preventDefault();

    const file = document.getElementById('import-file').files[0];

    if (!file) {
        showToast('请选择文件', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
        const res = await fetch(`${API_BASE}/import`, {
            method: 'POST',
            body: formData
        });

        if (!res.ok) {
            const err = await res.json();
            showToast(err.error || '导入失败', 'error');
            return;
        }

        closeModal();
        showToast('数据导入成功');
        loadPlayers();
        loadGames();
    } catch (err) {
        showToast('导入失败', 'error');
    }
}

async function exportData() {
    try {
        const res = await fetch(`${API_BASE}/export`);
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `game_scores_${new Date().toISOString().slice(0,10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showToast('数据导出成功');
    } catch (err) {
        showToast('导出失败', 'error');
    }
}

// ============ 初始化 ============

document.addEventListener('DOMContentLoaded', () => {
    loadPlayers();
});

// 点击模态框外部关闭
document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') {
        closeModal();
    }
});