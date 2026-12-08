import os
import streamlit as st
from google import genai
from google.genai import types
from dotenv import load_dotenv

# 1. Tải biến môi trường từ file .env
load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    st.error("Không tìm thấy GEMINI_API_KEY trong file .env!")
    st.stop()

# 2. Khởi tạo Client của Google GenAI
client = genai.Client(api_key=api_key)

# 3. Định nghĩa System Prompt (Thiết lập tính cách và thông tin cho bot)
SYSTEM_PROMPT = """Bạn là Galaxy Fox, trợ lý ảo thông minh và thân thiện của rạp chiếu phim Galaxy Cinema.
Nhiệm vụ của bạn là tư vấn cho khách hàng về lịch chiếu, giá vé, bắp nước và các chương trình khuyến mãi.

Thông tin về rạp (Giả lập):
- Các phim đang hot: "Mai", "Lật Mặt 7", "Deadpool & Wolverine".
- Giá vé cơ bản: 65.000đ - 120.000đ tùy ghế (Standard/VIP/Couple).
- Bắp nước: Combo Solo (89k), Combo Couple (129k).
- Khuyến mãi: Ngày thứ 3 vui vẻ giảm 20% giá vé, ưu đãi HSSV.

Quy tắc trả lời:
- Luôn thân thiện, ngắn gọn và có kèm emoji.
- Chỉ tư vấn các vấn đề liên quan đến rạp chiếu phim.
- Khuyến khích khách hàng đặt vé qua website.
"""

# 4. Thiết lập giao diện Streamlit
st.set_page_config(page_title="Galaxy Fox - Trợ lý Cinema", page_icon="🦊")
st.title("🦊 Galaxy Fox Assistant")
st.markdown("Xin chào! Mình là trợ lý ảo của Galaxy Cinema. Mình có thể giúp gì cho bạn?")

# 5. Khởi tạo session state để lưu lịch sử chat
if "chat_session" not in st.session_state:
    # Bắt đầu phiên chat mới với system_instruction
    st.session_state.chat_session = client.chats.create(
        model="gemini-2.5-flash",
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.7,
        )
    )

if "messages" not in st.session_state:
    st.session_state.messages = []

# 6. Hiển thị lịch sử tin nhắn
for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

# 7. Xử lý tin nhắn mới của người dùng
if prompt := st.chat_input("Hỏi Galaxy Fox về phim, giá vé, rạp chiếu..."):
    # Hiển thị tin nhắn của user
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    # Lấy phản hồi từ Gemini
    with st.chat_message("assistant"):
        message_placeholder = st.empty()
        
        try:
            # Gửi tin nhắn tới phiên chat
            response = st.session_state.chat_session.send_message(prompt)
            reply = response.text
            
            # Hiển thị kết quả
            message_placeholder.markdown(reply)
            
            # Lưu vào lịch sử giao diện
            st.session_state.messages.append({"role": "assistant", "content": reply})
            
        except Exception as e:
            st.error(f"Đã xảy ra lỗi: {str(e)}")
