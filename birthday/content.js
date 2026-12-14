// Đổi tên, lời chúc và chú thích ảnh tại đây.
// Có thể thay trực tiếp các tệp 01.jpg đến 06.jpg trong birthday/photos.
// Ảnh 01 và 02 nằm phía trước đảo, ảnh 03 và 04 ở mặt sau. Album hiển thị cả sáu.
window.birthday = {
  name: 'Nín',
  // Nội dung phiếu quà do thỏ mang tới.
  delivery: {
    gift: 'Một cái ôm thật lâu',
    note: 'Khi nào cần một chút ấm áp, cứ đưa mình tấm phiếu này nhé. Không có ngày hết hạn đâu!'
  },
  // Lời chúc trên tấm thiệp tải về sau khi gom đủ 6 ngôi sao.
  cardMessage: 'Chúc cậu một tuổi mới nhẹ như mây, đầy ắp tiếng cười và những chuyến đi!',
  // Mỗi bông hoa mở một lời nhắn, theo thứ tự từ trái qua phải.
  flowers: [
    'Mong cậu luôn có một người sẵn lòng nghe hết câu chuyện dài nhất ngày của cậu.',
    'Chúc cậu đủ can đảm để thử điều mà cậu vẫn hẹn “để hôm nào”.',
    'Mong những buổi sáng của cậu có nắng, có món ăn ngon và có tin vui.',
    'Ngày nào thấy mệt, cứ nghỉ một chút nhé. Hoa cũng cần thời gian để nở mà.',
    'Cảm ơn cậu đã có mặt trong những ngày bình thường nhất của mình.'
  ],
  bouquetMessage: 'Cả bó hoa này là của {name}. Chúc cậu một tuổi mới rực rỡ theo cách của riêng mình!',
  letter: [
    '{name} ơi,',
    'Hôm nay có một hòn đảo nhỏ bay đến tìm cậu. Trên đảo có bánh kem, có nhạc, và có cả những khoảnh khắc mà mình muốn giữ lại thật lâu.',
    'Chúc tuổi mới của cậu có thật nhiều ngày được cười đến đau cả bụng, những chuyến đi bất chợt và những người chỉ cần ngồi cạnh thôi cũng thấy vui.',
    'Giờ thì cùng thổi nến và ngắm pháo hoa nhé!'
  ],
  signature: 'Thương cậu thật nhiều ♡',
  fireworks: {
    enabled: true,
    autoPlay: false,
    soundEnabled: true,
    finaleMessage: 'Chúc cậu một tuổi mới rực rỡ như bầu trời đêm nay!',
    colors: ['#FF629B','#FFD86B','#B58AFF','#78E8FF','#FF9C78','#6FFFD2'],
    soundVolume: .6,
    quality: 'auto',
    shellType: 'Random',
    shellSize: 2,
    skyLighting: true,
    islandLighting: true,
    brightness: .8,
    longExposure: false,
    birthdayPatterns: ['heart','star','crown','butterfly','cake','name','happyBirthday'],
    maxActiveBursts: 8,
    showDuration: 35
  },
  photos: [
    { file: '01.jpg', caption: 'Có nhau là vui' },
    { file: '02.jpg', caption: 'Một ngày đi thật xa' },
    { file: '03.jpg', caption: 'Một bông hoa dành cho cậu' },
    { file: '04.jpg', caption: 'Rực rỡ theo cách riêng' },
    { file: '05.jpg', caption: 'Một thoáng bình yên' },
    { file: '06.jpg', caption: 'Thêm một năm đáng nhớ' }
  ]
};
