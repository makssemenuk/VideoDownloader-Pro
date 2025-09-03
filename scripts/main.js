document.addEventListener('DOMContentLoaded', function() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const videoPreview = document.getElementById('videoPreview');
    const progressBar = document.getElementById('progressBar');
    const progress = document.getElementById('progress');
    const progressText = document.getElementById('progressText');
    const scareOverlay = document.getElementById('scareOverlay');
    const scareSound = document.getElementById('scareSound');
    const qualityBtns = document.querySelectorAll('.quality-btn');
    const videoUrlInput = document.getElementById('videoUrl');

    // Функция извлечения YouTube Video ID из URL
    function getYouTubeVideoId(url) {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    }

    // Функция получения информации о видео через YouTube oEmbed API
    async function getVideoInfo(videoId) {
        try {
            // Используем YouTube oEmbed API для получения информации
            const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
            
            const response = await fetch(oembedUrl);
            const data = await response.json();
            
            return {
                title: data.title,
                thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
                duration: generateRandomDuration(),
                size: generateRandomSize(),
                author: data.author_name
            };
        } catch (error) {
            // Если API не работает, используем запасной метод
            return {
                title: await getVideoTitle(videoId),
                thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
                duration: generateRandomDuration(),
                size: generateRandomSize(),
                author: "YouTube"
            };
        }
    }

    // Запасной метод получения названия (парсинг HTML)
    async function getVideoTitle(videoId) {
        try {
            // Используем публичный CORS прокси для получения HTML страницы
            const proxyUrl = 'https://api.allorigins.win/get?url=';
            const targetUrl = encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`);
            
            const response = await fetch(proxyUrl + targetUrl);
            const data = await response.json();
            const html = data.contents;
            
            // Извлекаем название из HTML
            const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/);
            if (titleMatch && titleMatch[1]) {
                return titleMatch[1].replace(' - YouTube', '').trim();
            }
            
            return `Видео ${videoId}`;
        } catch (error) {
            return `Крутое видео ${videoId.substring(0, 4)}`;
        }
    }

    // Генерация случайной длительности
    function generateRandomDuration() {
        const minutes = Math.floor(Math.random() * 20) + 1;
        const seconds = Math.floor(Math.random() * 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    // Генерация случайного размера файла
    function generateRandomSize() {
        const size = (Math.random() * 100 + 10).toFixed(1);
        return `${size} MB`;
    }

    // Обработка кнопки анализа
    analyzeBtn.addEventListener('click', async function() {
        const videoUrl = videoUrlInput.value.trim();
        
        if (!videoUrl) {
            alert('Пожалуйста, вставьте ссылку на видео!');
            return;
        }

        const videoId = getYouTubeVideoId(videoUrl);
        
        if (!videoId) {
            alert('Пожалуйста, вставьте корректную ссылку на YouTube видео!');
            return;
        }

        analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Анализируем...';
        analyzeBtn.disabled = true;
        
        try {
            // Получаем информацию о видео
            const videoInfo = await getVideoInfo(videoId);
            
            // Обновляем информацию на странице
            updateVideoPreview(videoInfo);
            
            setTimeout(() => {
                videoPreview.style.display = 'block';
                analyzeBtn.innerHTML = '<i class="fas fa-check"></i> Готово!';
                analyzeBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            }, 1000);
            
        } catch (error) {
            console.error('Ошибка получения информации о видео:', error);
            
            // В случае ошибки используем базовую информацию
            const fallbackInfo = {
                title: 'Классное видео',
                thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
                duration: generateRandomDuration(),
                size: generateRandomSize(),
                author: 'YouTube'
            };
            
            updateVideoPreview(fallbackInfo);
            
            setTimeout(() => {
                videoPreview.style.display = 'block';
                analyzeBtn.innerHTML = '<i class="fas fa-check"></i> Готово!';
                analyzeBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            }, 1000);
        }
    });

    // Обновление превью видео
    function updateVideoPreview(videoInfo) {
        const videoImage = videoPreview.querySelector('.video-info img');
        const videoTitle = videoPreview.querySelector('.info h3');
        const videoDuration = videoPreview.querySelector('.info p:first-of-type');
        const videoSize = videoPreview.querySelector('.info p:last-of-type');
        
        videoImage.src = videoInfo.thumbnail;
        videoImage.alt = videoInfo.title;
        videoTitle.textContent = videoInfo.title;
        videoDuration.textContent = `Длительность: ${videoInfo.duration} | Качество: HD | Автор: ${videoInfo.author}`;
        videoSize.textContent = `Размер: ${videoInfo.size}`;
        
        // Обновляем размеры в кнопках качества
        updateQualityButtons(videoInfo.size);
    }

    // Обновление размеров в кнопках качества
    function updateQualityButtons(baseSize) {
        const baseSizeNum = parseFloat(baseSize);
        const sizes = [
            (baseSizeNum * 1.5).toFixed(1),  // 1080p
            baseSizeNum,                      // 720p
            (baseSizeNum * 0.6).toFixed(1)   // 480p
        ];
        
        qualityBtns.forEach((btn, index) => {
            const qualityText = btn.innerHTML;
            const newText = qualityText.replace(/\([\d\.]+ MB\)/, `(${sizes[index]} MB)`);
            btn.innerHTML = newText;
        });
    }

    // Выбор качества
    qualityBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            qualityBtns.forEach(b => b.classList.remove('selected'));
            this.classList.add('selected');
        });
    });

    // ГЛАВНЫЙ ПРАНК - кнопка скачивания
    downloadBtn.addEventListener('click', function() {
        if (videoPreview.style.display === 'none') {
            alert('Сначала проанализируйте видео!');
            return;
        }
        
        // Показываем прогресс бар
        progressBar.style.display = 'block';
        downloadBtn.disabled = true;
        downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Скачивание...';
        
        let progressValue = 0;
        const progressInterval = setInterval(() => {
            progressValue += Math.random() * 8 + 3;
            
            if (progressValue >= 100) {
                progressValue = 100;
                clearInterval(progressInterval);
                
                // Задержка перед страшилкой
                setTimeout(() => {
                    showScare();
                }, 500);
            }
            
            progress.style.width = progressValue + '%';
            
            // Реалистичные сообщения
            if (progressValue < 20) {
                progressText.textContent = 'Подключение к серверу YouTube...';
            } else if (progressValue < 40) {
                progressText.textContent = 'Получение ссылки на видео...';
            } else if (progressValue < 60) {
                progressText.textContent = `Загрузка: ${Math.floor(progressValue)}%`;
            } else if (progressValue < 80) {
                progressText.textContent = 'Конвертация видео...';
            } else if (progressValue < 95) {
                progressText.textContent = 'Сжатие файла...';
            } else {
                progressText.textContent = 'Завершение загрузки...';
            }
        }, 300);
    });

    // ... existing code ...

// ... existing code ...

    // Функция показа страшилки
    function showScare() {
        // Создаем изображение из base64
        const scareImageData = 'data:image/jpeg;base64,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';
        
        // Полноэкранный режим для максимального эффекта
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {});
        }
        
        // Блокируем прокрутку и скрываем все остальное
        document.body.style.overflow = 'hidden';
        document.body.style.cursor = 'none';
        
        // Обновляем источник изображения
        const scareImage = document.getElementById('scareImage');
        scareImage.src = scareImageData;
        
        // Показываем страшное изображение
        scareOverlay.style.display = 'flex';
        
        // Воспроизводим звук (если есть)
        try {
            scareSound.play().catch(() => {});
        } catch (e) {}
        
        // Максимальная вибрация на мобильных
        if (navigator.vibrate) {
            // Долгая интенсивная вибрация
            navigator.vibrate([500, 200, 500, 200, 500, 200, 800]);
        }
        
        // Дополнительные страшные эффекты
        let effectsCount = 0;
        const scaryEffects = setInterval(() => {
            // Случайные вспышки и изменения фильтров
            if (Math.random() > 0.7) {
                scareOverlay.style.backgroundColor = Math.random() > 0.5 ? 'red' : 'white';
                setTimeout(() => {
                    scareOverlay.style.backgroundColor = 'black';
                }, 100);
            }
            
            // Дополнительная вибрация каждые 3 секунды
            if (effectsCount % 30 === 0 && navigator.vibrate) {
                navigator.vibrate([300, 100, 300]);
            }
            
            effectsCount++;
        }, 100);
        
        // Предотвращаем закрытие по ESC или другим клавишам
        const preventEscape = (e) => {
            e.preventDefault();
            e.stopPropagation();
            return false;
        };
        
        document.addEventListener('keydown', preventEscape);
        document.addEventListener('keyup', preventEscape);
        
        // Автоматическое закрытие через 15 секунд
        setTimeout(() => {
            clearInterval(scaryEffects);
            document.removeEventListener('keydown', preventEscape);
            document.removeEventListener('keyup', preventEscape);
            hideScare();
        }, 15000);
        
        // Дополнительный клик для закрытия (на случай если пользователь хочет закрыть раньше)
        scareOverlay.addEventListener('click', function closeHandler() {
            clearInterval(scaryEffects);
            document.removeEventListener('keydown', preventEscape);
            document.removeEventListener('keyup', preventEscape);
            scareOverlay.removeEventListener('click', closeHandler);
            hideScare();
        });
    }

    // Функция скрытия страшилки
    function hideScare() {
        scareOverlay.style.display = 'none';
        document.body.style.cursor = 'auto';
        document.body.style.overflow = 'auto';
        
        // Выход из полноэкранного режима
        if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
        }
        
        // Показываем сообщение
        setTimeout(() => {
            alert('😄 РОЗЫГРЫШ! Ты попался! 😄\n\nЭто был пранк! Фото горело целых 15 секунд! 😅\n\nНадеюсь не сильно испугался! 🎭\n\nТеперь можешь пранкануть друзей!');
            
            // Сброс кнопки
            downloadBtn.disabled = false;
            downloadBtn.innerHTML = '<i class="fas fa-download"></i> СКАЧАТЬ ВИДЕО';
            progressBar.style.display = 'none';
            progress.style.width = '0%';
        }, 800);
    }

// ... existing code ...

// ... existing code ...

    function showFakeNotification() {
        const notifications = [
            '✅ Пользователь скачал видео: ' + (Math.floor(Math.random() * 1000) + 1),
            '⬇️ Загружено сегодня: ' + (Math.floor(Math.random() * 50000) + 100000).toLocaleString() + ' видео',
            '🔥 Популярное видео загружается!',
            '⚡ Сервер работает на максимальной скорости!',
            '🎬 Новый контент доступен для скачивания',
            '📱 Мобильная версия обновлена'
        ];
        
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #28a745, #20c997);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 1000;
            font-size: 14px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideInRight 0.4s ease;
        `;
        
        notification.textContent = notifications[Math.floor(Math.random() * notifications.length)];
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.4s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 400);
        }, 4000);
    }

    // Автоматический анализ при вставке ссылки
    videoUrlInput.addEventListener('paste', function() {
        setTimeout(() => {
            if (getYouTubeVideoId(this.value)) {
                analyzeBtn.click();
            }
        }, 100);
    });

    // CSS для анимаций уведомлений
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}); 