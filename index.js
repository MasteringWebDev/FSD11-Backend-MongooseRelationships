import express from 'express'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { ObjectId } from 'bson'
dotenv.config()

const app = express()
app.use(express.json())

const batchSchema = new mongoose.Schema({
  number: Number,
  course: String,
  includesCapstone: Boolean
})

// 1. Embedded Documents
// const studentSchema = new mongoose.Schema({
//   name: String,
//   email: {
//     type: String,
//     unique: true
//   },
//   batch: batchSchema
// })

// 2. References
const Batch = mongoose.model('Batch', batchSchema)

const studentSchema = new mongoose.Schema({
  name: String,
  email: {
    type: String,
    unique: true
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: Batch
  }
})

const Student = mongoose.model('Student', studentSchema)

app.get('/', (req, res) => {
  res.send('Model relationships')
})

app.get('/students', async (req, res) => {
  try {
    const students = await Student.find({}).populate('batch')
    res.json({
      data: students
    })
  } catch (error) {
    res.status(500).json({
      message: 'Something went wrong'
    })
  }
})

app.post('/students', async (req, res) => {
  try {
    const { name, email, batch } = req.body
    await Student.create({ name, email, batch })
    res.status(201).json({
      message: 'Student registered'
    })
  } catch (error) {
    res.status(500).json({
      message: 'Something went wrong'
    })
  }
})

app.get('/batches', async (req, res) => {
  try {
    const batches = await Batch.find({})
    res.json({
      data: batches
    })
  } catch (error) {
    res.status(500).json({
      message: 'Something went wrong'
    })
  }
})

app.post('/batches', async (req, res) => {
  try {
    const { number, course, includesCapstone } = req.body
    await Batch.create({ number, course, includesCapstone })
    res.status(201).json({
      message: 'Batch created'
    })
  } catch (error) {
    res.status(500).json({
      message: 'Something went wrong'
    })
  }
})

mongoose.connect(process.env.MONGODB_URL)
  .then(() => {
    console.log('DB connected ✅')
    app.listen(3000, () => {
      console.log('Server is up ✅')
    })
})


/*
  # Database Relationships
    - Relation ship defined how one resource is connected to another resource
    - Examples:
      - Student <-> Batch
      - User <-> Profile
    
    - Why relationships?
      Applications rarely have only one type of data, usually these resouces are connected with each other
    - Examples:
      - Social Media App
        - Post <-> User, Comment <-> Post, Comment <-> User
      - ECommerce App
        - Prodcuct <-> Seller, Order <-> Customer, Cart <-> User, Cart <-> Product
    
    - Types of relationships:
      - One-to-One (1:1)
        - One document is related to exactly one other document
        - Examples:
          - User <-> Profile
          - Person <-> Passport
      - One-to-Many (1:N)
        - One document can have multiple related documents
        - Examples:
          - User <-> Post(s)
          - Customer <-> Order(s)
      - Many-to-Many (M:N)
        - Multiple documenys are related to multiple documemts
        - Examples:
          - Student(s) <-> Course(s)
          - Actor(s) <-> Movie(s)

    - Storing relationships in MongoDB
      - Two approaches:
        1. Embedded documents
          - Store the related document inside the parent document
          - Examples:
            1. Student(s) <-> Batch
              - Student document
                {
                  name: 'Eric',
                  email: 'eric@gmail.com',
                  batch: { // Batch info embedded
                    number: 11
                    course: 'MERN',
                    includesCapstone: true
                  }
                }
            2. Post <-> Comment(s)
              - Post document
              {
                content: 'Lorem Ipsum'
                imageURL: 'www.image1.jpg'
                comments: [ // Comment info embedded
                  {
                    user: 'Eric',
                    text: 'Lovely!!'
                  },
                  {
                    user: 'Jane',
                    text: 'Excellent!!'
                  }
                ]
              }

          - Advantages:
            - Simple structure
            - Faster reads
          - Disadvantages:
            - Duplicate data
            - Large documents
            - Difficuly to update shared data
          - When to opt:
            - Related data is small
            - Rarely changes
            - Always fetched together
            - Examples:
              - Address within User
              - Specification within Product


        2. References
          - Store only the ObjectId of another document
          - Examples:
            1. Student(s) <-> Batch
              - Student document
                {
                  _id: ObjectId(6a590bed5cbb2e43b5912iuy) 
                  name: 'Eric',
                  email: 'eric@gmail.com',
                  batch: ObjectId(6a590bed5cbb2e43b5786dae) // Reference
                }
              - Batch document
                {
                  _id: ObjectId(6a590bed5cbb2e43b5786dae)
                  number: 11
                  course: 'MERN',
                  includesCapstone: true
                }
            2. Post <-> Comment(s)
              - Post document
              {
                content: 'Lorem Ipsum'
                imageURL: 'www.image1.jpg'
                comments: [
                  ObjectId(6a590bed5cbb2e43b5786dae),
                  ObjectId(6a590bed5cbb2e43b5786daf),
                  ObjectId(6a590bed5cbb2e43b5786dag)
                ]
              }
            
          - Advantages:
            - No data duplication
            - Easy to update shared data
            - Better for complex relationships
          - Disadvantages:
            - Requires additional queries
            - Slightly slower than embedded documents
          - When to opt?
            - Related data is large
            - Frequently ranges
            - Shared by multiple documents

          - Concepts:
            - Referencing a model to another model
              - Syntax:
                Model1
                {
                  abc: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: Model2
                  }
                }
            - populate()
              - Fetches referenced documents automatically
              - Syntax: .populate('abc')
        
*/