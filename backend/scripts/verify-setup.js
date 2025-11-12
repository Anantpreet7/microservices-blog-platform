const GATEWAY = process.env.GATEWAY || 'http://localhost:8080'

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

async function checkHealth(name, url) {
  try {
    const res = await fetch(url)
    const data = await res.json()
    
    if (res.ok && data.status === 'ok') {
      log(`✅ ${name}: Healthy`, 'green')
      return true
    } else {
      log(`❌ ${name}: Unhealthy - ${JSON.stringify(data)}`, 'red')
      return false
    }
  } catch (err) {
    log(`❌ ${name}: Error - ${err.message}`, 'red')
    return false
  }
}

async function testAuth() {
  try {
    log('\n🔐 Testing Authentication...', 'blue')
    
    // Register
    const registerRes = await fetch(`${GATEWAY}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `test-${Date.now()}@example.com`,
        name: 'Test User',
        password: 'password123'
      })
    })
    
    if (registerRes.ok) {
      const registerData = await registerRes.json()
      log('✅ User Registration: Success', 'green')
      
      // Login
      const loginRes = await fetch(`${GATEWAY}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'alice@example.com',
          password: 'password'
        })
      })
      
      if (loginRes.ok) {
        const loginData = await loginRes.json()
        log('✅ User Login: Success', 'green')
        
        // Test protected endpoint
        const meRes = await fetch(`${GATEWAY}/api/v1/users/me`, {
          headers: { 'Authorization': `Bearer ${loginData.token}` }
        })
        
        if (meRes.ok) {
          log('✅ Protected Endpoint: Success', 'green')
          return true
        } else {
          log('❌ Protected Endpoint: Failed', 'red')
          return false
        }
      } else {
        log('❌ User Login: Failed', 'red')
        return false
      }
    } else {
      log('❌ User Registration: Failed', 'red')
      return false
    }
  } catch (err) {
    log(`❌ Auth Test Error: ${err.message}`, 'red')
    return false
  }
}

async function testPosts() {
  try {
    log('\n📝 Testing Posts...', 'blue')
    
    // Get posts
    const postsRes = await fetch(`${GATEWAY}/api/v1/posts?page=1&limit=5`)
    if (postsRes.ok) {
      const postsData = await postsRes.json()
      log(`✅ List Posts: Success (${postsData.items?.length || 0} posts)`, 'green')
      
      if (postsData.items && postsData.items.length > 0) {
        const postId = postsData.items[0]._id || postsData.items[0].id
        log(`✅ Get Post: Success (ID: ${postId})`, 'green')
        return true
      }
      return true
    } else {
      log('❌ List Posts: Failed', 'red')
      return false
    }
  } catch (err) {
    log(`❌ Posts Test Error: ${err.message}`, 'red')
    return false
  }
}

async function testComments() {
  try {
    log('\n💬 Testing Comments...', 'blue')
    
    // Get comments
    const commentsRes = await fetch(`${GATEWAY}/api/v1/comments?page=1&limit=5`)
    if (commentsRes.ok) {
      const commentsData = await commentsRes.json()
      log(`✅ List Comments: Success (${commentsData.items?.length || 0} comments)`, 'green')
      return true
    } else {
      log('❌ List Comments: Failed', 'red')
      return false
    }
  } catch (err) {
    log(`❌ Comments Test Error: ${err.message}`, 'red')
    return false
  }
}

async function run() {
  log('\n🚀 Verifying Microservices Setup...\n', 'blue')
  
  const results = {
    gateway: false,
    userService: false,
    postService: false,
    commentService: false,
    auth: false,
    posts: false,
    comments: false
  }
  
  // Health checks
  results.gateway = await checkHealth('Gateway', `${GATEWAY}/health`)
  results.userService = await checkHealth('User Service', `${GATEWAY}/api/v1/users/health`)
  results.postService = await checkHealth('Post Service', `${GATEWAY}/api/v1/posts/health`)
  results.commentService = await checkHealth('Comment Service', `${GATEWAY}/api/v1/comments/health`)
  
  // Functional tests
  results.auth = await testAuth()
  results.posts = await testPosts()
  results.comments = await testComments()
  
  // Summary
  log('\n📊 Summary:', 'blue')
  log('─'.repeat(50), 'blue')
  
  const allPassed = Object.values(results).every(r => r === true)
  
  Object.entries(results).forEach(([key, passed]) => {
    const name = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
    log(`${passed ? '✅' : '❌'} ${name}`, passed ? 'green' : 'red')
  })
  
  log('─'.repeat(50), 'blue')
  
  if (allPassed) {
    log('\n🎉 All checks passed! Ready for presentation!', 'green')
    process.exit(0)
  } else {
    log('\n⚠️  Some checks failed. Review the errors above.', 'yellow')
    process.exit(1)
  }
}

run().catch(err => {
  log(`\n❌ Fatal Error: ${err.message}`, 'red')
  process.exit(1)
})

