/*!
 * 二合一部署包桥接：轻量版（站点根）↔ 完整版（/full/）整页切换时的播放状态传递。
 * 数据结构与完整版 src/renderer/utils/liteBridge.ts 保持一致（localStorage: pp_play_handoff_v1）。
 * 仅负责读写与字段转换；何时保存/恢复由 app.js 调用。
 */
(function (window) {
    'use strict';

    var KEY = 'pp_play_handoff_v1';
    var MAX_SONGS = 1000;

    function write(data) {
        try {
            window.localStorage.setItem(KEY, JSON.stringify(data));
            return true;
        } catch (e) {
            return false;
        }
    }

    function read() {
        try {
            var raw = window.localStorage.getItem(KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function clear() {
        try {
            window.localStorage.removeItem(KEY);
        } catch (e) {}
    }

    /** 读取后立即清除（一次性消费，避免误恢复过期状态） */
    function take() {
        var data = read();
        clear();
        return data;
    }

    /** 轻量版歌曲对象 → 中性结构（与完整版 HandoffSong 字段一致） */
    function toHandoffSong(music) {
        if (!music || music.id === undefined || music.id === null) return null;
        return {
            id: music.id,
            name: music.name || '',
            artist: Array.isArray(music.artist) ? music.artist.join(' / ') : (music.artist || ''),
            album: music.album || '',
            source: music.source || 'netease',
            pic: (music.pic && music.pic !== 'err') ? music.pic : '',
            pic_id: music.pic_id,
            lyric_id: music.lyric_id,
            url_id: music.url_id
        };
    }

    /** 中性结构 → 轻量版歌曲对象（播放链接由轻量版重新解析，不沿用旧直链） */
    function toLiteSong(song) {
        if (!song || song.id === undefined || song.id === null) return null;
        var id = song.id;
        return {
            id: id,
            name: song.name || '',
            artist: song.artist || '',
            album: song.album || '',
            source: song.source || 'netease',
            pic: (song.pic && song.pic !== 'err') ? song.pic : 'light/cover-default.png',
            pic_id: (song.pic_id !== undefined && song.pic_id !== null) ? song.pic_id : id,
            lyric_id: (song.lyric_id !== undefined && song.lyric_id !== null) ? song.lyric_id : id,
            url_id: (song.url_id !== undefined && song.url_id !== null) ? song.url_id : id,
            url: ''
        };
    }

    /** 组装从轻量版切到完整版的状态对象；无可传歌曲时返回 null */
    function buildHandoff(index, time, playing, songs) {
        var list = [];
        for (var i = 0; i < songs.length && list.length < MAX_SONGS; i++) {
            var s = toHandoffSong(songs[i]);
            if (s) list.push(s);
        }
        if (!list.length) return null;
        var idx = Math.max(0, Math.min(parseInt(index, 10) || 0, list.length - 1));
        return {
            v: 1,
            from: 'lite',
            at: Date.now(),
            index: idx,
            time: Math.max(0, Number(time) || 0),
            playing: playing !== false,
            songs: list
        };
    }

    window.PPBridge = {
        KEY: KEY,
        write: write,
        read: read,
        clear: clear,
        take: take,
        toHandoffSong: toHandoffSong,
        toLiteSong: toLiteSong,
        buildHandoff: buildHandoff
    };
})(window);
