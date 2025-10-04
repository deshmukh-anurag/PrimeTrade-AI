import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Post from '../models/Post.js';

const sampleUsers = [
  {
    username: 'admin',
    email: 'admin@social.com',
    password: 'admin123',
    role: 'admin',
    bio: 'System Administrator',
    avatar: 'https://via.placeholder.com/150/007bff/ffffff?text=A'
  },
  {
    username: 'john_doe',
    email: 'john@example.com',
    password: 'user123',
    role: 'user',
    bio: 'Software Developer from New York',
    avatar: 'https://via.placeholder.com/150/28a745/ffffff?text=J'
  },
  {
    username: 'jane_smith',
    email: 'jane@example.com',
    password: 'user123',
    role: 'user',
    bio: 'UI/UX Designer and coffee lover ☕',
    avatar: 'https://via.placeholder.com/150/dc3545/ffffff?text=J'
  },
  {
    username: 'bob_wilson',
    email: 'bob@example.com',
    password: 'user123',
    role: 'user',
    bio: 'Digital Marketing Expert | Travel Enthusiast',
    avatar: 'https://via.placeholder.com/150/ffc107/000000?text=B'
  },
  {
    username: 'alice_johnson',
    email: 'alice@example.com',
    password: 'user123',
    role: 'user',
    bio: 'Data Scientist | Machine Learning Enthusiast',
    avatar: 'https://via.placeholder.com/150/6f42c1/ffffff?text=A'
  },
  {
    username: 'mike_brown',
    email: 'mike@example.com',
    password: 'user123',
    role: 'user',
    bio: 'Photographer & Content Creator 📸',
    avatar: 'https://via.placeholder.com/150/fd7e14/ffffff?text=M',
    isActive: false // Inactive user for testing
  },
  {
    username: 'sarah_davis',
    email: 'sarah@example.com',
    password: 'user123',
    role: 'admin',
    bio: 'Community Manager & Social Media Expert',
    avatar: 'https://via.placeholder.com/150/e83e8c/ffffff?text=S'
  }
];

const samplePosts = [
  {
    content: "🚀 Just launched my new React project! Excited to share it with the community. #React #JavaScript #WebDev",
    tags: ["react", "javascript", "webdev", "coding"]
  },
  {
    content: "Beautiful sunrise this morning! Sometimes you need to step back and appreciate the simple things in life. 🌅 #nature #photography #mindfulness",
    tags: ["nature", "photography", "lifestyle"]
  },
  {
    content: "Working on a new machine learning model for image recognition. The results are promising! 🤖 #MachineLearning #AI #DataScience",
    tags: ["machinelearning", "ai", "datascience", "python"]
  },
  {
    content: "Coffee shop hopping in downtown today ☕ Found some amazing local roasters! Any recommendations for tomorrow? #coffee #local #smallbusiness",
    tags: ["coffee", "local", "recommendations"]
  },
  {
    content: "UI/UX tip of the day: Always design with accessibility in mind. It makes your product better for everyone! 🎨 #UX #Design #Accessibility",
    tags: ["ux", "design", "accessibility", "tips"]
  },
  {
    content: "Just finished a 10km run! 🏃‍♂️ Training for my first marathon is going well. Who else is into running here? #running #fitness #marathon",
    tags: ["running", "fitness", "health", "marathon"]
  },
  {
    content: "Sharing some travel photos from my recent trip to Japan 🇯🇵 The culture and food were absolutely incredible! #travel #japan #culture #food",
    tags: ["travel", "japan", "culture", "photography"]
  },
  {
    content: "Tech tip: Don't forget to backup your code regularly! I just set up automated backups and it's a lifesaver 💾 #programming #backup #devtips",
    tags: ["programming", "tips", "backup", "development"]
  }
];

async function createSampleData() {
  try {
    console.log('🗑️  Clearing existing data...');
    
    // Clear existing data
    await User.deleteMany({});
    await Post.deleteMany({});
    
    console.log('👥 Creating sample users...');
    
    // Create users with hashed passwords
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      const user = new User({
        ...userData,
        password: hashedPassword,
        lastLogin: userData.username === 'admin' ? new Date() : new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Random last login within 30 days
      });
      
      await user.save();
      createdUsers.push(user);
      console.log(`✅ Created user: ${userData.username} (${userData.role})`);
    }
    
    console.log('📝 Creating sample posts...');
    
    // Create posts for users (excluding the inactive user)
    const activeUsers = createdUsers.filter(user => user.isActive);
    
    for (let i = 0; i < samplePosts.length; i++) {
      const postData = samplePosts[i];
      const randomUser = activeUsers[Math.floor(Math.random() * activeUsers.length)];
      
      const post = new Post({
        ...postData,
        author: randomUser._id,
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random creation time within 7 days
        likes: Math.floor(Math.random() * 20), // Random likes 0-19
        comments: [] // We'll add comments separately if needed
      });
      
      // Add some random likes from other users
      const numLikes = Math.floor(Math.random() * Math.min(5, activeUsers.length));
      const shuffledUsers = [...activeUsers].sort(() => 0.5 - Math.random());
      
      for (let j = 0; j < numLikes; j++) {
        if (shuffledUsers[j]._id.toString() !== randomUser._id.toString()) {
          post.likedBy.push(shuffledUsers[j]._id);
        }
      }
      post.likes = post.likedBy.length;
      
      await post.save();
      console.log(`✅ Created post by ${randomUser.username}: "${postData.content.substring(0, 50)}..."`);
    }
    
    // Add some comments to posts
    console.log('💬 Adding sample comments...');
    const posts = await Post.find().populate('author');
    const commentTexts = [
      "Great post! Thanks for sharing 👍",
      "This is really helpful, appreciate it!",
      "Totally agree with this point of view",
      "Amazing work! Keep it up 🔥",
      "Thanks for the inspiration!",
      "Could you share more details about this?",
      "Love seeing content like this on my feed",
      "This made my day! 😊"
    ];
    
    for (const post of posts.slice(0, 5)) { // Add comments to first 5 posts
      const numComments = Math.floor(Math.random() * 3) + 1; // 1-3 comments
      
      for (let i = 0; i < numComments; i++) {
        const randomCommenter = activeUsers[Math.floor(Math.random() * activeUsers.length)];
        const randomComment = commentTexts[Math.floor(Math.random() * commentTexts.length)];
        
        if (randomCommenter._id.toString() !== post.author._id.toString()) {
          post.comments.push({
            user: randomCommenter._id,
            content: randomComment,
            createdAt: new Date(Date.now() - Math.random() * 2 * 24 * 60 * 60 * 1000) // Random time within 2 days
          });
        }
      }
      
      await post.save();
      console.log(`✅ Added ${post.comments.length} comments to post by ${post.author.username}`);
    }
    
    console.log('\n🎉 Sample data created successfully!');
    console.log('\n📊 Summary:');
    console.log(`👥 Users: ${createdUsers.length} (${createdUsers.filter(u => u.role === 'admin').length} admins, ${createdUsers.filter(u => u.role === 'user').length} regular users)`);
    console.log(`📝 Posts: ${samplePosts.length}`);
    console.log(`❌ Inactive users: ${createdUsers.filter(u => !u.isActive).length}`);
    
    console.log('\n🔑 Test Credentials:');
    console.log('Admin: admin@social.com / admin123');
    console.log('User: john@example.com / user123');
    console.log('User: jane@example.com / user123');
    
  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  }
}

// Export for use in other scripts
export { createSampleData, sampleUsers, samplePosts };

// If running directly
if (process.argv[1] === new URL(import.meta.url).pathname) {
  createSampleData()
    .then(() => {
      console.log('\n✅ Sample data creation completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Failed to create sample data:', error);
      process.exit(1);
    });
}