"""
多游戏积分榜 - 后端 API
"""
from flask import Flask, jsonify, request, send_file, send_from_directory
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__, static_folder='static', static_url_path='')
CORS(app)

@app.route('/')
def index():
    return send_from_directory('static', 'index.html')

DATA_FILE = '/data/data.json'

# 确保数据目录存在
os.makedirs('/data', exist_ok=True)

def load_data():
    """加载数据"""
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {
        'players': [],
        'games': [],
        'scores': [],
        'logs': []
    }

def save_data(data):
    """保存数据"""
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

# ============ 玩家管理 ============

@app.route('/api/players', methods=['GET'])
def get_players():
    """获取所有玩家"""
    data = load_data()
    return jsonify(data['players'])

@app.route('/api/players', methods=['POST'])
def add_player():
    """添加玩家"""
    player = request.json
    if not player.get('name'):
        return jsonify({'error': '玩家姓名不能为空'}), 400

    data = load_data()

    # 检查是否已存在同名玩家
    for p in data['players']:
        if p['name'] == player['name']:
            return jsonify({'error': '玩家已存在'}), 400

    new_player = {
        'id': datetime.now().strftime('%Y%m%d%H%M%S'),
        'name': player['name'],
        'created_at': datetime.now().isoformat()
    }
    data['players'].append(new_player)
    save_data(data)

    # 记录日志
    log_entry(new_player['id'], 'add_player', f"添加玩家: {new_player['name']}")

    return jsonify(new_player), 201

@app.route('/api/players/<player_id>', methods=['PUT'])
def update_player(player_id):
    """更新玩家"""
    player = request.json
    data = load_data()

    for p in data['players']:
        if p['id'] == player_id:
            p['name'] = player.get('name', p['name'])
            save_data(data)
            log_entry(player_id, 'update_player', f"更新玩家: {p['name']}")
            return jsonify(p)

    return jsonify({'error': '玩家不存在'}), 404

@app.route('/api/players/<player_id>', methods=['DELETE'])
def delete_player(player_id):
    """删除玩家"""
    data = load_data()

    for i, p in enumerate(data['players']):
        if p['id'] == player_id:
            name = p['name']
            data['players'].pop(i)
            # 同时删除该玩家的积分记录
            data['scores'] = [s for s in data['scores'] if s['player_id'] != player_id]
            save_data(data)
            log_entry(player_id, 'delete_player', f"删除玩家: {name}")
            return jsonify({'success': True})

    return jsonify({'error': '玩家不存在'}), 404

# ============ 游戏管理 ============

@app.route('/api/games', methods=['GET'])
def get_games():
    """获取所有游戏"""
    data = load_data()
    return jsonify(data['games'])

@app.route('/api/games', methods=['POST'])
def add_game():
    """添加游戏"""
    game = request.json
    if not game.get('name'):
        return jsonify({'error': '游戏名称不能为空'}), 400

    data = load_data()

    new_game = {
        'id': datetime.now().strftime('%Y%m%d%H%M%S'),
        'name': game['name'],
        'color': game.get('color', '#6366f1'),
        'created_at': datetime.now().isoformat()
    }
    data['games'].append(new_game)
    save_data(data)

    log_entry(new_game['id'], 'add_game', f"添加游戏: {new_game['name']}")

    return jsonify(new_game), 201

@app.route('/api/games/<game_id>', methods=['PUT'])
def update_game(game_id):
    """更新游戏"""
    game_data = request.json
    data = load_data()

    for g in data['games']:
        if g['id'] == game_id:
            g['name'] = game_data.get('name', g['name'])
            g['color'] = game_data.get('color', g['color'])
            save_data(data)
            log_entry(game_id, 'update_game', f"更新游戏: {g['name']}")
            return jsonify(g)

    return jsonify({'error': '游戏不存在'}), 404

@app.route('/api/games/<game_id>', methods=['DELETE'])
def delete_game(game_id):
    """删除游戏"""
    data = load_data()

    for i, g in enumerate(data['games']):
        if g['id'] == game_id:
            name = g['name']
            data['games'].pop(i)
            # 同时删除该游戏的积分记录
            data['scores'] = [s for s in data['scores'] if s['game_id'] != game_id]
            save_data(data)
            log_entry(game_id, 'delete_game', f"删除游戏: {name}")
            return jsonify({'success': True})

    return jsonify({'error': '游戏不存在'}), 404

# ============ 积分管理 ============

@app.route('/api/scores', methods=['GET'])
def get_scores():
    """获取积分记录"""
    data = load_data()
    return jsonify(data['scores'])

@app.route('/api/scores/by-game/<game_id>', methods=['GET'])
def get_scores_by_game(game_id):
    """按游戏获取积分榜（可选时间范围）"""
    data = load_data()

    time_range = request.args.get('range', 'all')

    if time_range == 'today':
        start_time = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    elif time_range == 'month':
        start_time = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    else:
        start_time = None

    # 筛选该游戏的积分记录
    game_scores = data['scores']
    if start_time:
        game_scores = [s for s in game_scores
                      if datetime.fromisoformat(s['created_at']) >= start_time]

    # 按玩家汇总
    player_totals = {}
    for s in game_scores:
        if s['game_id'] == game_id:
            pid = s['player_id']
            if pid not in player_totals:
                player_totals[pid] = 0
            player_totals[pid] += s['change']

    # 获取玩家名称
    player_names = {p['id']: p['name'] for p in data['players']}

    result = []
    for pid, total in player_totals.items():
        result.append({
            'player_id': pid,
            'player_name': player_names.get(pid, '未知'),
            'total': total
        })

    # 按积分降序排列
    result.sort(key=lambda x: x['total'], reverse=True)

    return jsonify(result)

@app.route('/api/scores', methods=['POST'])
def add_score():
    """添加积分变动"""
    score_data = request.json

    game_id = score_data.get('game_id')
    player_id = score_data.get('player_id')
    change = score_data.get('change', 0)

    if not game_id or not player_id:
        return jsonify({'error': '游戏和玩家不能为空'}), 400

    data = load_data()

    # 验证游戏和玩家存在
    game_exists = any(g['id'] == game_id for g in data['games'])
    player_exists = any(p['id'] == player_id for p in data['players'])

    if not game_exists:
        return jsonify({'error': '游戏不存在'}), 400
    if not player_exists:
        return jsonify({'error': '玩家不存在'}), 400

    new_score = {
        'id': datetime.now().strftime('%Y%m%d%H%M%S%f'),
        'game_id': game_id,
        'player_id': player_id,
        'change': change,
        'created_at': datetime.now().isoformat()
    }
    data['scores'].append(new_score)
    save_data(data)

    # 获取名称用于日志
    game_name = next((g['name'] for g in data['games'] if g['id'] == game_id), '')
    player_name = next((p['name'] for p in data['players'] if p['id'] == player_id), '')

    log_entry(player_id, 'add_score',
              f"玩家 {player_name} 在游戏 {game_name} 的积分变动: {'+' if change >= 0 else ''}{change}")

    return jsonify(new_score), 201

# ============ 日志 ============

def log_entry(operator_id, operation, detail):
    """记录操作日志"""
    data = load_data()
    log = {
        'id': datetime.now().strftime('%Y%m%d%H%M%S%f'),
        'operator_id': operator_id,
        'operation': operation,
        'detail': detail,
        'created_at': datetime.now().isoformat()
    }
    data['logs'].append(log)
    save_data(data)

@app.route('/api/logs', methods=['GET'])
def get_logs():
    """获取操作日志"""
    data = load_data()
    return jsonify(data['logs'][-100:])  # 返回最近100条

# ============ 导入导出 ============

@app.route('/api/export', methods=['GET'])
def export_data():
    """导出所有数据"""
    data = load_data()
    export_file = '/tmp/export.json'

    with open(export_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    return send_file(export_file, mimetype='application/json',
                     as_attachment=True, download_name='game_scores_export.json')

@app.route('/api/import', methods=['POST'])
def import_data():
    """导入数据"""
    if 'file' not in request.files:
        return jsonify({'error': '没有上传文件'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': '没有选择文件'}), 400

    try:
        imported_data = json.load(file)
    except json.JSONDecodeError:
        return jsonify({'error': '文件格式错误'}), 400

    # 验证必要字段
    required = ['players', 'games', 'scores']
    for field in required:
        if field not in imported_data:
            return jsonify({'error': f'缺少必要字段: {field}'}), 400

    save_data(imported_data)

    log_entry('system', 'import_data', f"导入数据: {len(imported_data['players'])} 玩家, "
              f"{len(imported_data['games'])} 游戏, {len(imported_data['scores'])} 积分记录")

    return jsonify({'success': True, 'message': '数据导入成功'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)